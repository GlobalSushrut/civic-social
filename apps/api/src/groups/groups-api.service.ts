import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GroupEntity } from '../entities/group.entity';
import { GroupMemberEntity } from '../entities/group-member.entity';
import { GroupCategoryEntity } from '../entities/group-category.entity';

@Injectable()
export class GroupsApiService {
  constructor(
    @InjectRepository(GroupEntity)
    private groupRepository: Repository<GroupEntity>,
    @InjectRepository(GroupMemberEntity)
    private groupMemberRepository: Repository<GroupMemberEntity>,
    @InjectRepository(GroupCategoryEntity)
    private groupCategoryRepository: Repository<GroupCategoryEntity>,
  ) {}

  private readonly leadershipRoles = ['admin', 'owner', 'jury'];
  private readonly leadershipMax = 10;
  private readonly leadershipMin = 2;
  private readonly memberMax = 1000;
  private readonly maintenanceFeeThreshold = 100; // after 100 active members, requires subscription

  async createGroup(data: any) {
    const privacy = data.privacy ?? (data.isPublic === false ? 'private' : 'public');
    const membershipType =
      data.membershipType ?? (data.requiresApproval ? 'approval_required' : 'open');

    const group = this.groupRepository.create({
      name: data.name,
      slug: data.slug,
      type: data.type,
      description: data.description,
      jurisdiction: data.jurisdiction,
      tier: data.tier || 'community',
      businessType: data.businessType,
      domain: data.domain,
      dataPrivacyLevel: data.dataPrivacyLevel || 'open_source',
      privacy,
      membershipType,
      isPublic: privacy === 'public',
      requiresApproval: membershipType === 'approval_required' || data.requiresApproval || false,
      address: data.address,
      creatorId: data.createdBy,
      memberCount: data.createdBy ? 1 : 0,
    });

    const savedGroup = await this.groupRepository.save(group);

    if (Array.isArray(data.categories) && data.categories.length > 0) {
      const categories = data.categories
        .filter((c: any) => c && typeof c.name === 'string' && c.name.trim().length > 0)
        .slice(0, 50)
        .map((c: any, index: number) =>
          this.groupCategoryRepository.create({
            id: `cat_${Date.now()}_${index}_${Math.random().toString(36).slice(2, 8)}`,
            groupId: savedGroup.id,
            name: String(c.name).trim(),
            description: c.description ? String(c.description).trim() : undefined,
            icon: c.icon ? String(c.icon).trim() : undefined,
            displayOrder: index,
            isActive: true,
          }),
        );

      if (categories.length > 0) {
        await this.groupCategoryRepository.save(categories);
      }

    }

    if (data.createdBy) {
      const existing = await this.groupMemberRepository.findOne({
        where: {
          groupId: savedGroup.id,
          userId: data.createdBy,
        },
      });

      if (!existing) {
        const member = this.groupMemberRepository.create({
          id: `member_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`,
          groupId: savedGroup.id,
          userId: data.createdBy,
          role: 'admin',
          permissions: ['all'],
          status: 'active',
        });
        await this.groupMemberRepository.save(member);
      }
    }

    return savedGroup;
  }

  async listManageCategories(groupId: string, requesterProfileId: string) {
    await this.assertCanManageGroup(groupId, requesterProfileId);

    const categories = await this.groupCategoryRepository.find({
      where: {
        groupId,
        isActive: true,
      },
      order: { displayOrder: 'ASC' as any },
      take: 200,
    });

    return categories.map((c) => ({
      id: c.id,
      name: c.name,
      description: c.description,
      icon: c.icon,
      color: c.color,
      displayOrder: c.displayOrder,
      isActive: c.isActive,
      createdAt: c.createdAt,
      updatedAt: c.updatedAt,
    }));
  }

  async createManageCategory(
    groupId: string,
    requesterProfileId: string,
    data: { name: string; description?: string; icon?: string },
  ) {
    await this.assertCanManageGroup(groupId, requesterProfileId);

    const name = String(data.name || '').trim();
    if (!name) {
      throw new BadRequestException('Category name is required');
    }

    const maxOrderRaw = await this.groupCategoryRepository
      .createQueryBuilder('cat')
      .select('MAX(cat.displayOrder)', 'max')
      .where('cat.groupId = :groupId', { groupId })
      .andWhere('cat.isActive = true')
      .getRawOne();

    const nextOrder = (maxOrderRaw?.max ? Number(maxOrderRaw.max) : 0) + 1;

    const category = this.groupCategoryRepository.create({
      id: `cat_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`,
      groupId,
      name,
      description: data.description ? String(data.description).trim() : undefined,
      icon: data.icon ? String(data.icon).trim() : undefined,
      displayOrder: nextOrder,
      isActive: true,
    });

    return await this.groupCategoryRepository.save(category);
  }

  async updateManageCategory(
    groupId: string,
    requesterProfileId: string,
    categoryId: string,
    data: { name?: string; description?: string; icon?: string; isActive?: boolean },
  ) {
    await this.assertCanManageGroup(groupId, requesterProfileId);

    const category = await this.groupCategoryRepository.findOne({
      where: { id: categoryId, groupId },
    });
    if (!category) {
      throw new NotFoundException('Category not found');
    }

    if (data.name !== undefined) {
      const name = String(data.name).trim();
      if (!name) throw new BadRequestException('Category name cannot be empty');
      category.name = name;
    }
    if (data.description !== undefined) {
      category.description = data.description ? String(data.description).trim() : '';
    }
    if (data.icon !== undefined) {
      category.icon = data.icon ? String(data.icon).trim() : '';
    }
    if (data.isActive !== undefined) {
      category.isActive = Boolean(data.isActive);
    }

    return await this.groupCategoryRepository.save(category);
  }

  async deleteManageCategory(groupId: string, requesterProfileId: string, categoryId: string) {
    await this.assertCanManageGroup(groupId, requesterProfileId);

    const category = await this.groupCategoryRepository.findOne({
      where: { id: categoryId, groupId },
    });
    if (!category) {
      throw new NotFoundException('Category not found');
    }

    category.isActive = false;
    await this.groupCategoryRepository.save(category);
    return { ok: true };
  }

  async updateManageSettings(
    groupId: string,
    requesterProfileId: string,
    data: {
      name?: string;
      description?: string;
      jurisdiction?: string;
      address?: string;
      privacy?: string;
      membershipType?: string;
      tier?: string;
      businessType?: string;
      domain?: string;
      dataPrivacyLevel?: string;
      showInNearbyFeed?: boolean;
      isActive?: boolean;
    },
  ) {
    await this.assertCanManageGroup(groupId, requesterProfileId);

    const group = await this.getGroupById(groupId);
    if (!group) throw new NotFoundException('Group not found');

    if (data.name !== undefined) {
      const v = String(data.name).trim();
      if (!v) throw new BadRequestException('Group name cannot be empty');
      group.name = v;
    }

    if (data.description !== undefined) {
      group.description = data.description ? String(data.description).trim() : undefined;
    }

    if (data.jurisdiction !== undefined) {
      const v = String(data.jurisdiction).trim();
      if (!v) throw new BadRequestException('Jurisdiction cannot be empty');
      group.jurisdiction = v;
    }

    if (data.address !== undefined) {
      group.address = data.address ? String(data.address).trim() : undefined;
    }

    if (data.privacy !== undefined) {
      const v = String(data.privacy).trim();
      if (!['public', 'private', 'invite_only'].includes(v)) {
        throw new BadRequestException('Invalid privacy');
      }
      group.privacy = v;
      group.isPublic = v === 'public';
    }

    if (data.membershipType !== undefined) {
      const v = String(data.membershipType).trim();
      if (!['open', 'approval_required', 'invite_only'].includes(v)) {
        throw new BadRequestException('Invalid membership type');
      }
      group.membershipType = v;
      group.requiresApproval = v === 'approval_required';
    }

    if (data.tier !== undefined) {
      const v = String(data.tier).trim();
      if (!['community', 'star_business'].includes(v)) {
        throw new BadRequestException('Invalid tier');
      }
      group.tier = v;
    }

    if (data.businessType !== undefined) {
      const v = data.businessType ? String(data.businessType).trim() : undefined;
      if (v && !['company', 'rental_space', 'business_association', 'service_provider', 'educational', 'other'].includes(v)) {
        throw new BadRequestException('Invalid businessType');
      }
      group.businessType = v;
    }

    if (data.domain !== undefined) {
      group.domain = data.domain ? String(data.domain).trim() : undefined;
    }

    if (data.dataPrivacyLevel !== undefined) {
      const v = String(data.dataPrivacyLevel).trim();
      if (!['open_source', 'zk_private'].includes(v)) {
        throw new BadRequestException('Invalid dataPrivacyLevel');
      }
      group.dataPrivacyLevel = v;
    }

    if (data.showInNearbyFeed !== undefined) {
      if (Boolean(data.showInNearbyFeed)) {
        const leadershipCount = await this.countLeadership(groupId);
        if (leadershipCount < this.leadershipMin) {
          throw new ForbiddenException('Leadership council minimum not met (requires at least 2)');
        }
      }
      group.showInNearbyFeed = Boolean(data.showInNearbyFeed);
    }

    if (data.isActive !== undefined) {
      group.isActive = Boolean(data.isActive);
    }

    return await this.groupRepository.save(group);
  }

  async getGroupById(id: string) {
    return await this.groupRepository.findOne({ where: { id } });
  }

  async joinGroup(
    groupId: string,
    profileId: string,
    answers?: any,
    files?: any,
  ) {
    // Check if group requires approval
    const group = await this.getGroupById(groupId);

    if (!group) {
      throw new Error('Group not found');
    }

    if (group.memberCount >= this.memberMax) {
      throw new ForbiddenException('This group is at maximum capacity');
    }

    const existing = await this.groupMemberRepository.findOne({
      where: {
        groupId,
        userId: profileId,
      },
    });

    if (existing && existing.status === 'active') {
      return {
        status: 'approved',
        message: 'Already a member',
      };
    }

    if (group.membershipType === 'invite_only') {
      throw new ForbiddenException('This group is invite-only');
    }

    const status = group.requiresApproval ? 'pending' : 'active';

    if (status === 'active') {
      this.assertSubscriptionAllowsNewActiveMember(group);
    }

    if (existing) {
      const wasActive = existing.status === 'active';
      existing.status = status;
      await this.groupMemberRepository.save(existing);

      if (!wasActive && status === 'active') {
        await this.groupRepository.increment({ id: groupId }, 'memberCount', 1);
      }
    } else {
      const member = this.groupMemberRepository.create({
        id: `member_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`,
        groupId,
        userId: profileId,
        role: 'member',
        permissions: ['create_issue', 'create_post', 'create_listing', 'confirm', 'vote', 'comment'],
        status,
      });
      await this.groupMemberRepository.save(member);

      if (status === 'active') {
        await this.groupRepository.increment({ id: groupId }, 'memberCount', 1);
      }
    }

    return {
      status: group.requiresApproval ? 'pending' : 'approved',
      message: group.requiresApproval
        ? 'Application submitted for review'
        : 'Successfully joined group',
    };
  }

  async getManageOverview(groupId: string, requesterProfileId: string) {
    const group = await this.getGroupById(groupId);
    if (!group) throw new NotFoundException('Group not found');

    await this.assertCanManageGroup(groupId, requesterProfileId);

    const [pendingCount, activeCount, leadershipCount] = await Promise.all([
      this.groupMemberRepository.count({ where: { groupId, status: 'pending' } }),
      this.groupMemberRepository.count({ where: { groupId, status: 'active' } }),
      this.countLeadership(groupId),
    ]);

    const requiresMaintenanceFee = (group.memberCount ?? 0) >= this.maintenanceFeeThreshold;
    const maintenancePaid = group.subscriptionStatus === 'active';

    return {
      group: {
        id: group.id,
        name: group.name,
        slug: group.slug,
        jurisdiction: group.jurisdiction,
        requiresApproval: group.requiresApproval,
        memberCount: group.memberCount,
        subscriptionStatus: group.subscriptionStatus ?? null,
      },
      counts: {
        pendingMembers: pendingCount,
        activeMembers: activeCount,
        leadership: leadershipCount,
        leadershipMax: this.leadershipMax,
      },
      billing: {
        threshold: this.maintenanceFeeThreshold,
        monthlyFeeUsd: 10,
        requiresMaintenanceFee,
        maintenancePaid,
        blockedReason:
          requiresMaintenanceFee && !maintenancePaid
            ? 'Group has reached maintenance threshold and requires subscription to add more members'
            : null,
      },
      limits: {
        memberMax: this.memberMax,
      },
    };
  }

  async listManageMembers(
    groupId: string,
    requesterProfileId: string,
    filters: { status?: string },
  ) {
    await this.assertCanManageGroup(groupId, requesterProfileId);

    const status = filters.status;
    const members = await this.groupMemberRepository.find({
      where: {
        groupId,
        ...(status ? { status } : {}),
      } as any,
      order: { joinedAt: 'DESC' as any },
      take: 500,
    });

    return members.map((m) => ({
      id: m.id,
      profileId: m.userId,
      role: m.role,
      permissions: m.permissions,
      status: m.status,
      joinedAt: m.joinedAt,
    }));
  }

  async approveMember(groupId: string, requesterProfileId: string, memberId: string, approved: boolean) {
    await this.assertCanManageGroup(groupId, requesterProfileId);

    const group = await this.getGroupById(groupId);
    if (!group) throw new NotFoundException('Group not found');

    const member = await this.groupMemberRepository.findOne({ where: { id: memberId, groupId } });
    if (!member) throw new NotFoundException('Member not found');

    if (member.status !== 'pending') {
      throw new BadRequestException('Only pending members can be approved/rejected');
    }

    if (approved) {
      if ((group.memberCount ?? 0) >= this.memberMax) {
        throw new ForbiddenException('This group is at maximum capacity');
      }

      this.assertSubscriptionAllowsNewActiveMember(group);

      member.status = 'active';
      await this.groupMemberRepository.save(member);
      await this.groupRepository.increment({ id: groupId }, 'memberCount', 1);

      return { memberId: member.id, status: 'active' };
    }

    member.status = 'inactive';
    await this.groupMemberRepository.save(member);
    return { memberId: member.id, status: 'inactive' };
  }

  async setMemberRole(groupId: string, requesterProfileId: string, memberId: string, role: string) {
    await this.assertCanManageGroup(groupId, requesterProfileId);

    const group = await this.getGroupById(groupId);
    if (!group) throw new NotFoundException('Group not found');

    const member = await this.groupMemberRepository.findOne({ where: { id: memberId, groupId } });
    if (!member) throw new NotFoundException('Member not found');

    if (member.status !== 'active') {
      throw new BadRequestException('Only active members can have roles changed');
    }

    if (role === 'admin') {
      throw new ForbiddenException('Admin role is reserved for the group creator');
    }

    if (member.role === 'admin' && role !== 'admin') {
      throw new ForbiddenException('Admin role cannot be changed');
    }

    const normalizedRole = String(role || '').trim();
    if (!['owner', 'jury', 'moderator', 'member', 'viewer'].includes(normalizedRole)) {
      throw new BadRequestException('Invalid role');
    }

    const wasLeadership = this.leadershipRoles.includes(member.role);
    const willBeLeadership = this.leadershipRoles.includes(normalizedRole);

    if (!wasLeadership && willBeLeadership) {
      const leadershipCount = await this.countLeadership(groupId);
      if (leadershipCount >= this.leadershipMax) {
        throw new ForbiddenException('Leadership council is at maximum capacity');
      }
    }

    if (wasLeadership && !willBeLeadership) {
      const leadershipCount = await this.countLeadership(groupId);
      if (leadershipCount <= this.leadershipMin) {
        throw new ForbiddenException('Group must have at least 2 leadership members');
      }
    }

    member.role = normalizedRole;
    member.permissions = this.applyDefaultPermissionsForRole(member.permissions || [], normalizedRole);
    return await this.groupMemberRepository.save(member);
  }

  private async assertCanManageGroup(groupId: string, profileId: string) {
    const member = await this.groupMemberRepository.findOne({
      where: {
        groupId,
        userId: profileId,
        status: 'active',
      },
    });

    if (!member) {
      throw new ForbiddenException('Not a member of this group');
    }

    if (member.permissions?.includes('all')) {
      return;
    }

    if (!['admin', 'owner'].includes(member.role)) {
      throw new ForbiddenException('Only admin/owner can manage this group');
    }
  }

  private async countLeadership(groupId: string) {
    return await this.groupMemberRepository
      .createQueryBuilder('m')
      .where('m.groupId = :groupId', { groupId })
      .andWhere('m.status = :status', { status: 'active' })
      .andWhere('m.role IN (:...roles)', { roles: this.leadershipRoles })
      .getCount();
  }

  private assertSubscriptionAllowsNewActiveMember(group: GroupEntity) {
    const currentCount = group.memberCount ?? 0;
    const wouldExceedThreshold = currentCount >= this.maintenanceFeeThreshold;
    if (wouldExceedThreshold && group.subscriptionStatus !== 'active') {
      throw new ForbiddenException('Group requires maintenance subscription to add more members');
    }
  }

  private applyDefaultPermissionsForRole(existing: string[], role: string) {
    const uniq = (items: string[]) => Array.from(new Set(items.filter(Boolean)));

    if (role === 'owner') {
      return uniq([...existing, 'all']);
    }

    if (role === 'jury') {
      return uniq([
        ...existing.filter((p) => p !== 'all'),
        'create_issue',
        'create_post',
        'create_listing',
        'confirm',
        'vote',
        'comment',
        'jury_vote',
      ]);
    }

    return uniq(existing.filter((p) => p !== 'all' && p !== 'jury_vote'));
  }

  async listMyGroups(profileId: string) {
    const memberships = await this.groupMemberRepository.find({
      where: {
        userId: profileId,
        status: 'active',
      },
    });

    const groupIds = memberships.map((m) => m.groupId);
    if (groupIds.length === 0) {
      return [];
    }

    return await this.groupRepository
      .createQueryBuilder('group')
      .where('group.id IN (:...ids)', { ids: groupIds })
      .andWhere('group.isActive = true')
      .orderBy('group.createdAt', 'DESC')
      .getMany();
  }

  async listMyMemberships(profileId: string) {
    const memberships = await this.groupMemberRepository.find({
      where: {
        userId: profileId,
      },
      take: 500,
    });

    const groupIds = Array.from(new Set(memberships.map((m) => m.groupId)));
    if (groupIds.length === 0) {
      return [];
    }

    const groups = await this.groupRepository
      .createQueryBuilder('group')
      .where('group.id IN (:...ids)', { ids: groupIds })
      .getMany();

    const byId = new Map(groups.map((g) => [g.id, g] as const));

    return memberships
      .map((m) => {
        const g = byId.get(m.groupId);
        if (!g) return null;
        return {
          group: {
            id: g.id,
            name: g.name,
            slug: g.slug,
            jurisdiction: g.jurisdiction,
            tier: g.tier,
            privacy: g.privacy,
            membershipType: g.membershipType,
            requiresApproval: g.requiresApproval,
            memberCount: g.memberCount,
            isActive: g.isActive,
          },
          membership: {
            id: m.id,
            profileId: m.userId,
            role: m.role,
            permissions: m.permissions,
            status: m.status,
            joinedAt: m.joinedAt,
          },
          canManage: m.status === 'active' && (m.role === 'admin' || m.role === 'owner' || (m.permissions || []).includes('all')),
        };
      })
      .filter(Boolean);
  }

  async createPost(data: {
    survaCellId: string;
    profileId: string;
    content: string;
    mediaUrls?: string[];
    postType?: string;
  }) {
    const member = await this.groupMemberRepository.findOne({
      where: {
        groupId: data.survaCellId,
        userId: data.profileId,
        status: 'active',
      },
    });

    if (!member) {
      throw new ForbiddenException('Not a member of this group');
    }

    if (!member.permissions.includes('create_post') && !member.permissions.includes('all')) {
      throw new ForbiddenException('No permission to create posts');
    }

    // Implementation would use group_post table
    return {
      id: Math.random().toString(36),
      survaCellId: data.survaCellId,
      profileId: data.profileId,
      content: data.content,
      mediaUrls: data.mediaUrls || [],
      postType: data.postType || 'discussion',
      status: 'pending',
      createdAt: new Date(),
    };
  }

  async approvePost(
    groupId: string,
    postId: string,
    approverId: string,
    approved: boolean,
    reason?: string,
  ) {
    const member = await this.groupMemberRepository.findOne({
      where: {
        groupId,
        userId: approverId,
        status: 'active',
      },
    });

    if (!member) {
      throw new ForbiddenException('Not a member of this group');
    }

    const canModerate =
      member.permissions?.includes('all') || ['admin', 'owner', 'moderator'].includes(member.role);
    if (!canModerate) {
      throw new ForbiddenException('No permission to moderate posts');
    }

    // Panel rule: approving (publishing/verification) requires at least 2 leadership members.
    if (approved) {
      const leadershipCount = await this.countLeadership(groupId);
      if (leadershipCount < this.leadershipMin) {
        throw new ForbiddenException('Leadership council minimum not met (requires at least 2)');
      }
    }

    // TODO: Persist post moderation once group_post table exists.
    return {
      postId,
      status: approved ? 'approved' : 'rejected',
      approvedBy: approverId,
      approvedAt: new Date(),
      reason,
    };
  }

  async getGroupPosts(
    groupId: string,
    filters: { status?: string; limit: number; offset: number },
  ) {
    // Implementation would query group_post table
    return [];
  }

  async getGroupMembers(groupId: string, requesterProfileId: string, filters: { role?: string; limit: number }) {
    const requester = await this.groupMemberRepository.findOne({
      where: {
        groupId,
        userId: requesterProfileId,
        status: 'active',
      },
    });
    if (!requester) {
      throw new ForbiddenException('Not a member of this group');
    }

    const limit = Math.min(filters.limit || 50, 200);

    const query = this.groupMemberRepository
      .createQueryBuilder('m')
      .where('m.groupId = :groupId', { groupId })
      .andWhere('m.status = :status', { status: 'active' });

    if (filters.role) {
      query.andWhere('m.role = :role', { role: filters.role });
    }

    const members = await query.orderBy('m.joinedAt', 'DESC').limit(limit).getMany();

    return members.map((m) => ({
      id: m.id,
      profileId: m.userId,
      role: m.role,
      joinedAt: m.joinedAt,
      issuesReported: m.issuesReported,
      confirmsGiven: m.confirmsGiven,
      commentsPosted: m.commentsPosted,
      votesGiven: m.votesGiven,
    }));
  }

  async listGroups(filters: {
    tier?: string;
    jurisdiction?: string;
    search?: string;
    limit: number;
  }) {
    const query = this.groupRepository.createQueryBuilder('group');

    if (filters.tier) {
      query.andWhere('group.tier = :tier', { tier: filters.tier });
    }

    if (filters.jurisdiction) {
      query.andWhere('group.jurisdiction = :jurisdiction', {
        jurisdiction: filters.jurisdiction,
      });
    }

    if (filters.search) {
      query.andWhere(
        '(group.name ILIKE :search OR group.description ILIKE :search)',
        { search: `%${filters.search}%` },
      );
    }

    query.andWhere('group.isPublic = true');

    return await query.limit(filters.limit).getMany();
  }
}
