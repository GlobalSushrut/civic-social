import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IssueEntity } from '../entities/issue.entity';
import { GroupMemberEntity } from '../entities/group-member.entity';
import { EventLogEntity } from '../entities/event-log.entity';

@Injectable()
export class IssuesService {
  constructor(
    @InjectRepository(IssueEntity) private issueRepo: Repository<IssueEntity>,
    @InjectRepository(GroupMemberEntity) private memberRepo: Repository<GroupMemberEntity>,
    @InjectRepository(EventLogEntity) private eventRepo: Repository<EventLogEntity>,
  ) {}

  async create(data: {
    groupId: string;
    categoryId: string;
    reporterId: string;
    title: string;
    description: string;
    voiceTranscript?: string;
    priority?: string;
    latitude?: number;
    longitude?: number;
    mediaKeys?: string[];
    isAnonymous?: boolean;
  }) {
    // Check if user is member
    const member = await this.memberRepo.findOne({
      where: { groupId: data.groupId, userId: data.reporterId, status: 'active' },
    });
    if (!member) throw new ForbiddenException('Not a member of this group');

    // Check permission
    if (!member.permissions.includes('create_issue') && !member.permissions.includes('all')) {
      throw new ForbiddenException('No permission to create issues');
    }

    // Generate issue ID
    const issueId = `ISSUE-${new Date().getFullYear()}-${data.groupId.slice(6, 12).toUpperCase()}-${Date.now().toString().slice(-6)}`;

    // Location bucketing (1km grid for privacy)
    let locationBucket: string | undefined;
    if (data.latitude && data.longitude) {
      const latBucket = Math.floor(data.latitude * 100) / 100; // ~1km precision
      const lonBucket = Math.floor(data.longitude * 100) / 100;
      locationBucket = `${latBucket},${lonBucket}`;
    }

    const location =
      data.latitude != null && data.longitude != null
        ? `SRID=4326;POINT(${data.longitude} ${data.latitude})`
        : undefined;

    const issue = this.issueRepo.create({
      id: issueId,
      groupId: data.groupId,
      categoryId: data.categoryId,
      reporterId: data.reporterId,
      title: data.title,
      description: data.description,
      voiceTranscript: data.voiceTranscript,
      priority: data.priority || 'normal',
      latitude: data.latitude,
      longitude: data.longitude,
      location,
      locationBucket,
      mediaKeys: data.mediaKeys || [],
      isAnonymous: data.isAnonymous || false,
      status: 'reported',
      verificationLevel: 'unverified',
    });

    await this.issueRepo.save(issue);

    // Append to event log
    await this.appendEvent('issue_create', {
      issueId,
      groupId: data.groupId,
      categoryId: data.categoryId,
      title: data.title,
    }, data.reporterId);

    // Update member stats
    await this.memberRepo.increment({ id: member.id }, 'issuesReported', 1);

    return issue;
  }

  async findAll(filters: {
    groupId: string;
    categoryId?: string;
    status?: string;
    priority?: string;
    verificationLevel?: string;
    search?: string;
    limit?: number;
    cursor?: string;
    requesterId?: string;
  }) {
    if (filters.requesterId) {
      const member = await this.memberRepo.findOne({
        where: { groupId: filters.groupId, userId: filters.requesterId, status: 'active' },
      });
      if (!member) throw new ForbiddenException('Not a member of this group');
    }

    const query = this.issueRepo
      .createQueryBuilder('issue')
      .where('issue.groupId = :groupId', { groupId: filters.groupId });

    if (filters.categoryId) {
      query.andWhere('issue.categoryId = :categoryId', { categoryId: filters.categoryId });
    }

    if (filters.status) {
      query.andWhere('issue.status = :status', { status: filters.status });
    }

    if (filters.priority) {
      query.andWhere('issue.priority = :priority', { priority: filters.priority });
    }

    if (filters.verificationLevel) {
      query.andWhere('issue.verificationLevel = :level', { level: filters.verificationLevel });
    }

    if (filters.search) {
      query.andWhere('(issue.title ILIKE :search OR issue.description ILIKE :search)', {
        search: `%${filters.search}%`,
      });
    }

    if (filters.cursor) {
      query.andWhere('issue.createdAt < :cursor', { cursor: new Date(filters.cursor) });
    }

    const limit = Math.min(filters.limit || 20, 100);
    query.orderBy('issue.createdAt', 'DESC').limit(limit);

    const issues = await query.getMany();

    return {
      issues,
      nextCursor: issues.length === limit ? issues[issues.length - 1].createdAt.toISOString() : null,
    };
  }

  async findById(issueId: string) {
    const issue = await this.issueRepo.findOne({ where: { id: issueId } });
    if (!issue) throw new NotFoundException('Issue not found');

    // Increment view count
    await this.issueRepo.increment({ id: issueId }, 'viewCount', 1);

    return issue;
  }

  async update(issueId: string, userId: string, data: Partial<IssueEntity>) {
    const issue = await this.findById(issueId);

    // Check permission (reporter, admin, or moderator)
    if (issue.reporterId !== userId) {
      const member = await this.memberRepo.findOne({
        where: { groupId: issue.groupId, userId, status: 'active' },
      });
      if (!member || (member.role !== 'admin' && member.role !== 'moderator')) {
        throw new ForbiddenException('No permission to update this issue');
      }
    }

    await this.issueRepo.update(issueId, data);
    await this.appendEvent('issue_update', { issueId, changes: Object.keys(data) }, userId);

    return this.findById(issueId);
  }

  async confirm(issueId: string, userId: string) {
    const issue = await this.findById(issueId);

    // Check if user is member
    const member = await this.memberRepo.findOne({
      where: { groupId: issue.groupId, userId, status: 'active' },
    });
    if (!member) throw new ForbiddenException('Not a member of this group');

    // Increment confirm count
    await this.issueRepo.increment({ id: issueId }, 'confirmCount', 1);

    // Update member stats
    await this.memberRepo.increment({ id: member.id }, 'confirmsGiven', 1);

    // Check if threshold reached for community verification
    const updatedIssue = await this.findById(issueId);
    if (updatedIssue.confirmCount >= 3 && updatedIssue.verificationLevel === 'unverified') {
      await this.issueRepo.update(issueId, { verificationLevel: 'community_verified' });
      await this.appendEvent('issue_community_verified', { issueId, confirmCount: updatedIssue.confirmCount }, userId);
    } else {
      await this.appendEvent('issue_confirm', { issueId }, userId);
    }

    return this.findById(issueId);
  }

  async vote(issueId: string, userId: string, voteType: 'up' | 'down') {
    const issue = await this.findById(issueId);

    // Check if user is member
    const member = await this.memberRepo.findOne({
      where: { groupId: issue.groupId, userId, status: 'active' },
    });
    if (!member) throw new ForbiddenException('Not a member of this group');

    // Increment vote count
    const increment = voteType === 'up' ? 1 : -1;
    await this.issueRepo.increment({ id: issueId }, 'voteCount', increment);

    // Update member stats
    await this.memberRepo.increment({ id: member.id }, 'votesGiven', 1);

    await this.appendEvent('issue_vote', { issueId, voteType }, userId);

    return this.findById(issueId);
  }

  async resolve(issueId: string, userId: string, resolutionNote: string) {
    const issue = await this.findById(issueId);

    // Check permission (admin or moderator)
    const member = await this.memberRepo.findOne({
      where: { groupId: issue.groupId, userId, status: 'active' },
    });
    if (!member || (member.role !== 'admin' && member.role !== 'moderator')) {
      throw new ForbiddenException('No permission to resolve issues');
    }

    await this.issueRepo.update(issueId, {
      status: 'resolved',
      resolvedAt: new Date(),
      resolutionNote,
    });

    await this.appendEvent('issue_resolve', { issueId, resolutionNote }, userId);

    return this.findById(issueId);
  }

  async close(issueId: string, userId: string) {
    const issue = await this.findById(issueId);

    // Check permission (admin or moderator)
    const member = await this.memberRepo.findOne({
      where: { groupId: issue.groupId, userId, status: 'active' },
    });
    if (!member || (member.role !== 'admin' && member.role !== 'moderator')) {
      throw new ForbiddenException('No permission to close issues');
    }

    await this.issueRepo.update(issueId, { status: 'closed' });
    await this.appendEvent('issue_close', { issueId }, userId);

    return this.findById(issueId);
  }

  private async appendEvent(kind: string, payload: any, actor?: string) {
    const prevEvent = await this.eventRepo.findOne({ order: { createdAt: 'DESC' } });
    const prevHash = prevEvent?.eventHash || '0'.repeat(64);
    const payloadJson = JSON.stringify(payload);
    
    const { createHash } = await import('crypto');
    const eventHash = createHash('sha256').update(prevHash + payloadJson).digest('hex');

    const event = this.eventRepo.create({
      id: `ev_${Date.now()}_${Math.random().toString(36).slice(2)}`,
      kind,
      payload: payloadJson,
      actor,
      prevEventHash: prevHash,
      eventHash,
    });

    await this.eventRepo.save(event);
    return event;
  }
}
