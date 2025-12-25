import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GroupEntity } from '../entities/group.entity';
import { GroupMemberEntity } from '../entities/group-member.entity';
import { GroupCategoryEntity } from '../entities/group-category.entity';

@Injectable()
export class GroupsService {
  constructor(
    @InjectRepository(GroupEntity) private groupRepo: Repository<GroupEntity>,
    @InjectRepository(GroupMemberEntity) private memberRepo: Repository<GroupMemberEntity>,
    @InjectRepository(GroupCategoryEntity) private categoryRepo: Repository<GroupCategoryEntity>,
  ) {}

  async create(data: {
    name: string;
    type: string;
    description?: string;
    location?: string;
    privacy?: string;
    membershipType?: string;
    creatorId: string;
    categories?: Array<{ name: string; description?: string; icon?: string }>;
  }) {
    const groupId = `group_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;

    // Create group
    const group = this.groupRepo.create({
      id: groupId,
      name: data.name,
      type: data.type,
      description: data.description,
      location: data.location,
      privacy: data.privacy || 'public',
      membershipType: data.membershipType || 'open',
      creatorId: data.creatorId,
      memberCount: 1,
    });

    await this.groupRepo.save(group);

    // Add creator as admin
    const member = this.memberRepo.create({
      id: `member_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`,
      groupId,
      userId: data.creatorId,
      role: 'admin',
      permissions: ['all'],
      status: 'active',
    });

    await this.memberRepo.save(member);

    // Create default categories if provided
    if (data.categories && data.categories.length > 0) {
      const categories = data.categories.map((cat, index) =>
        this.categoryRepo.create({
          id: `cat_${Date.now()}_${index}_${Math.random().toString(36).slice(2, 8)}`,
          groupId,
          name: cat.name,
          description: cat.description,
          icon: cat.icon,
          displayOrder: index,
        }),
      );
      await this.categoryRepo.save(categories);
    }

    return { group, member };
  }

  async findAll(filters: {
    type?: string;
    location?: string;
    search?: string;
    limit?: number;
    cursor?: string;
  }) {
    const query = this.groupRepo.createQueryBuilder('group').where('group.isActive = :active', { active: true });

    if (filters.type) {
      query.andWhere('group.type = :type', { type: filters.type });
    }

    if (filters.location) {
      query.andWhere('group.location ILIKE :location', { location: `%${filters.location}%` });
    }

    if (filters.search) {
      query.andWhere('(group.name ILIKE :search OR group.description ILIKE :search)', {
        search: `%${filters.search}%`,
      });
    }

    if (filters.cursor) {
      query.andWhere('group.createdAt < :cursor', { cursor: new Date(filters.cursor) });
    }

    const limit = Math.min(filters.limit || 20, 100);
    query.orderBy('group.createdAt', 'DESC').limit(limit);

    const groups = await query.getMany();

    return {
      groups,
      nextCursor: groups.length === limit ? groups[groups.length - 1].createdAt.toISOString() : null,
    };
  }

  async findById(groupId: string) {
    const group = await this.groupRepo.findOne({ where: { id: groupId, isActive: true } });
    if (!group) throw new NotFoundException('Group not found');
    return group;
  }

  async update(groupId: string, userId: string, data: Partial<GroupEntity>) {
    await this.checkPermission(groupId, userId, 'admin');
    await this.groupRepo.update(groupId, data);
    return this.findById(groupId);
  }

  async delete(groupId: string, userId: string) {
    await this.checkPermission(groupId, userId, 'admin');
    await this.groupRepo.update(groupId, { isActive: false });
    return { ok: true };
  }

  async join(groupId: string, userId: string, invitedBy?: string) {
    const group = await this.findById(groupId);

    // Check if already a member
    const existing = await this.memberRepo.findOne({ where: { groupId, userId } });
    if (existing) {
      if (existing.status === 'active') throw new ForbiddenException('Already a member');
      // Reactivate if previously left
      existing.status = 'active';
      await this.memberRepo.save(existing);
      return existing;
    }

    // Check membership type
    if (group.membershipType === 'invite_only' && !invitedBy) {
      throw new ForbiddenException('Invite required');
    }

    const member = this.memberRepo.create({
      id: `member_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`,
      groupId,
      userId,
      role: 'member',
      permissions: ['create_issue', 'confirm', 'vote', 'comment'],
      status: group.membershipType === 'approval_required' ? 'pending' : 'active',
      invitedBy,
    });

    await this.memberRepo.save(member);

    if (member.status === 'active') {
      await this.groupRepo.increment({ id: groupId }, 'memberCount', 1);
    }

    return member;
  }

  async leave(groupId: string, userId: string) {
    const member = await this.memberRepo.findOne({ where: { groupId, userId } });
    if (!member) throw new NotFoundException('Not a member');
    if (member.role === 'admin') {
      const adminCount = await this.memberRepo.count({ where: { groupId, role: 'admin', status: 'active' } });
      if (adminCount === 1) throw new ForbiddenException('Cannot leave, you are the only admin');
    }

    member.status = 'inactive';
    await this.memberRepo.save(member);
    await this.groupRepo.decrement({ id: groupId }, 'memberCount', 1);

    return { ok: true };
  }

  async getMembers(groupId: string, filters: { role?: string; status?: string; limit?: number; cursor?: string }) {
    const query = this.memberRepo
      .createQueryBuilder('member')
      .where('member.groupId = :groupId', { groupId })
      .andWhere('member.status = :status', { status: filters.status || 'active' });

    if (filters.role) {
      query.andWhere('member.role = :role', { role: filters.role });
    }

    if (filters.cursor) {
      query.andWhere('member.joinedAt < :cursor', { cursor: new Date(filters.cursor) });
    }

    const limit = Math.min(filters.limit || 50, 200);
    query.orderBy('member.joinedAt', 'DESC').limit(limit);

    const members = await query.getMany();

    return {
      members,
      nextCursor: members.length === limit ? members[members.length - 1].joinedAt.toISOString() : null,
    };
  }

  async assignRole(groupId: string, adminId: string, userId: string, role: string, permissions?: string[]) {
    await this.checkPermission(groupId, adminId, 'admin');

    const member = await this.memberRepo.findOne({ where: { groupId, userId } });
    if (!member) throw new NotFoundException('Member not found');

    member.role = role;
    if (permissions) member.permissions = permissions;
    await this.memberRepo.save(member);

    return member;
  }

  async createCategory(groupId: string, userId: string, data: { name: string; description?: string; icon?: string }) {
    await this.checkPermission(groupId, userId, 'admin');

    const maxOrder = await this.categoryRepo
      .createQueryBuilder('cat')
      .where('cat.groupId = :groupId', { groupId })
      .select('MAX(cat.displayOrder)', 'max')
      .getRawOne();

    const category = this.categoryRepo.create({
      id: `cat_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`,
      groupId,
      name: data.name,
      description: data.description,
      icon: data.icon,
      displayOrder: (maxOrder?.max || 0) + 1,
    });

    await this.categoryRepo.save(category);
    return category;
  }

  async getCategories(groupId: string) {
    return this.categoryRepo.find({
      where: { groupId, isActive: true },
      order: { displayOrder: 'ASC' },
    });
  }

  async updateCategory(groupId: string, userId: string, categoryId: string, data: Partial<GroupCategoryEntity>) {
    await this.checkPermission(groupId, userId, 'admin');
    await this.categoryRepo.update(categoryId, data);
    return this.categoryRepo.findOne({ where: { id: categoryId } });
  }

  async deleteCategory(groupId: string, userId: string, categoryId: string) {
    await this.checkPermission(groupId, userId, 'admin');
    await this.categoryRepo.update(categoryId, { isActive: false });
    return { ok: true };
  }

  private async checkPermission(groupId: string, userId: string, requiredRole: string) {
    const member = await this.memberRepo.findOne({ where: { groupId, userId, status: 'active' } });
    if (!member) throw new ForbiddenException('Not a member');

    const roleHierarchy: Record<string, number> = { viewer: 0, member: 1, moderator: 2, admin: 3 };
    if ((roleHierarchy[member.role] || 0) < (roleHierarchy[requiredRole] || 0)) {
      throw new ForbiddenException('Insufficient permissions');
    }
  }
}
