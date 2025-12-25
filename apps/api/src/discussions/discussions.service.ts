import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DiscussionEntity } from '../entities/discussion.entity';
import { IssueEntity } from '../entities/issue.entity';
import { GroupMemberEntity } from '../entities/group-member.entity';

@Injectable()
export class DiscussionsService {
  constructor(
    @InjectRepository(DiscussionEntity) private discussionRepo: Repository<DiscussionEntity>,
    @InjectRepository(IssueEntity) private issueRepo: Repository<IssueEntity>,
    @InjectRepository(GroupMemberEntity) private memberRepo: Repository<GroupMemberEntity>,
  ) {}

  /**
   * Create discussion post (NOT comment)
   */
  async createDiscussion(data: {
    issueId: string;
    authorDid: string;
    content: string;
    voiceTranscript?: string;
    mediaKeys?: string[];
    parentId?: string;
  }) {
    // Verify issue exists
    const issue = await this.issueRepo.findOne({ where: { id: data.issueId } });
    if (!issue) throw new NotFoundException('Issue not found');

    // Verify user is member of group
    const member = await this.memberRepo.findOne({
      where: { groupId: issue.groupId, userId: data.authorDid, status: 'active' },
    });
    if (!member) throw new ForbiddenException('Not a member of this group');

    // Create discussion
    const discussion = this.discussionRepo.create({
      id: `disc_${Date.now()}_${Math.random().toString(36).slice(2)}`,
      issueId: data.issueId,
      authorDid: data.authorDid,
      parentId: data.parentId,
      content: data.content,
      voiceTranscript: data.voiceTranscript,
      mediaKeys: data.mediaKeys || [],
    });

    await this.discussionRepo.save(discussion);

    // Update parent reply count if this is a reply
    if (data.parentId) {
      await this.discussionRepo.increment({ id: data.parentId }, 'replyCount', 1);
    }

    return discussion;
  }

  /**
   * Get discussions for issue (threaded)
   */
  async getDiscussions(issueId: string, parentId?: string) {
    const query = this.discussionRepo
      .createQueryBuilder('disc')
      .where('disc.issueId = :issueId', { issueId })
      .andWhere('disc.isDeleted = :isDeleted', { isDeleted: false });

    if (parentId) {
      query.andWhere('disc.parentId = :parentId', { parentId });
    } else {
      query.andWhere('disc.parentId IS NULL');
    }

    query.orderBy('disc.isPinned', 'DESC').addOrderBy('disc.upvotes', 'DESC').addOrderBy('disc.createdAt', 'ASC');

    return query.getMany();
  }

  /**
   * Upvote discussion (helpful vote)
   */
  async upvoteDiscussion(discussionId: string) {
    await this.discussionRepo.increment({ id: discussionId }, 'upvotes', 1);
    return this.discussionRepo.findOne({ where: { id: discussionId } });
  }

  /**
   * Pin discussion (moderators only)
   */
  async pinDiscussion(discussionId: string, moderatorDid: string) {
    // TODO: Verify moderator permissions
    await this.discussionRepo.update(discussionId, { isPinned: true });
    return this.discussionRepo.findOne({ where: { id: discussionId } });
  }

  /**
   * Mark discussion as resolved
   */
  async markResolved(discussionId: string, authorDid: string) {
    const discussion = await this.discussionRepo.findOne({ where: { id: discussionId } });
    if (!discussion) throw new NotFoundException('Discussion not found');

    if (discussion.authorDid !== authorDid) {
      throw new ForbiddenException('Only author can mark as resolved');
    }

    await this.discussionRepo.update(discussionId, { isResolved: true });
    return this.discussionRepo.findOne({ where: { id: discussionId } });
  }

  /**
   * Flag discussion for moderation
   */
  async flagDiscussion(discussionId: string, flagReason: string) {
    await this.discussionRepo.update(discussionId, {
      isFlagged: true,
      flagReason,
    });
    return this.discussionRepo.findOne({ where: { id: discussionId } });
  }

  /**
   * Delete discussion (moderators only)
   */
  async deleteDiscussion(discussionId: string, moderatorDid: string, reason: string) {
    // TODO: Verify moderator permissions
    await this.discussionRepo.update(discussionId, {
      isDeleted: true,
      deletedBy: moderatorDid,
      deletedReason: reason,
    });
    return { ok: true };
  }
}
