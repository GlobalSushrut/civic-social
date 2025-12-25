import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike } from 'typeorm';
import { IssueEntity } from '../entities/issue.entity';
import { GroupEntity } from '../entities/group.entity';
import { UserEntity } from '../entities/user.entity';

// TODO: Integrate with Elasticsearch for production
// For now, using PostgreSQL full-text search

export interface SearchResult {
  type: 'issue' | 'group' | 'user';
  id: string;
  title: string;
  description?: string;
  score: number;
  metadata?: any;
}

export interface InfiniteScrollResult<T> {
  items: T[];
  nextCursor: string | null;
  hasMore: boolean;
  total?: number;
}

@Injectable()
export class SearchService {
  constructor(
    @InjectRepository(IssueEntity) private issueRepo: Repository<IssueEntity>,
    @InjectRepository(GroupEntity) private groupRepo: Repository<GroupEntity>,
    @InjectRepository(UserEntity) private userRepo: Repository<UserEntity>,
  ) {}

  /**
   * Universal search across issues, groups, users
   */
  async search(
    query: string,
    filters?: {
      types?: ('issue' | 'group' | 'user')[];
      location?: { lat: number; lon: number; radius: number };
      status?: string;
      category?: string;
      limit?: number;
    },
  ): Promise<SearchResult[]> {
    const results: SearchResult[] = [];
    const limit = Math.min(filters?.limit || 20, 100);

    const types = filters?.types || ['issue', 'group', 'user'];

    // Search issues
    if (types.includes('issue')) {
      const issues = await this.issueRepo
        .createQueryBuilder('issue')
        .where('issue.title ILIKE :query', { query: `%${query}%` })
        .orWhere('issue.description ILIKE :query', { query: `%${query}%` })
        .limit(limit)
        .getMany();

      results.push(
        ...issues.map((issue) => ({
          type: 'issue' as const,
          id: issue.id,
          title: issue.title,
          description: issue.description,
          score: this.calculateRelevance(query, issue.title, issue.description),
          metadata: {
            status: issue.status,
            priority: issue.priority,
            confirmCount: issue.confirmCount,
          },
        })),
      );
    }

    // Search groups
    if (types.includes('group')) {
      const groups = await this.groupRepo
        .createQueryBuilder('group')
        .where('group.name ILIKE :query', { query: `%${query}%` })
        .orWhere('group.description ILIKE :query', { query: `%${query}%` })
        .limit(limit)
        .getMany();

      results.push(
        ...groups.map((group) => ({
          type: 'group' as const,
          id: group.id,
          title: group.name,
          description: group.description,
          score: this.calculateRelevance(query, group.name, group.description),
          metadata: {
            memberCount: group.memberCount,
            privacy: group.privacy,
          },
        })),
      );
    }

    // Search users
    if (types.includes('user')) {
      const users = await this.userRepo
        .createQueryBuilder('user')
        .where('user.displayName ILIKE :query', { query: `%${query}%` })
        .limit(limit)
        .getMany();

      results.push(
        ...users.map((user) => ({
          type: 'user' as const,
          id: user.id,
          title: user.displayName || 'Anonymous',
          score: this.calculateRelevance(query, user.displayName || ''),
          metadata: {
            reputationScore: user.reputationScore,
            verificationLevel: user.verificationLevel,
          },
        })),
      );
    }

    // Sort by relevance score
    return results.sort((a, b) => b.score - a.score).slice(0, limit);
  }

  /**
   * Infinite scroll for issues (Instagram-style)
   */
  async infiniteScrollIssues(
    cursor?: string,
    filters?: {
      groupId?: string;
      status?: string;
      priority?: string;
      categoryId?: string;
      limit?: number;
    },
  ): Promise<InfiniteScrollResult<IssueEntity>> {
    const limit = Math.min(filters?.limit || 20, 100);

    const query = this.issueRepo.createQueryBuilder('issue');

    // Apply filters
    if (filters?.groupId) {
      query.andWhere('issue.groupId = :groupId', { groupId: filters.groupId });
    }

    if (filters?.status) {
      query.andWhere('issue.status = :status', { status: filters.status });
    }

    if (filters?.priority) {
      query.andWhere('issue.priority = :priority', { priority: filters.priority });
    }

    if (filters?.categoryId) {
      query.andWhere('issue.categoryId = :categoryId', { categoryId: filters.categoryId });
    }

    // Cursor-based pagination
    if (cursor) {
      query.andWhere('issue.createdAt < :cursor', { cursor: new Date(cursor) });
    }

    query.orderBy('issue.createdAt', 'DESC').limit(limit + 1); // Fetch one extra to check hasMore

    const items = await query.getMany();
    const hasMore = items.length > limit;
    const resultItems = hasMore ? items.slice(0, limit) : items;

    return {
      items: resultItems,
      nextCursor: hasMore ? resultItems[resultItems.length - 1].createdAt.toISOString() : null,
      hasMore,
    };
  }

  /**
   * Infinite scroll for groups
   */
  async infiniteScrollGroups(
    cursor?: string,
    filters?: {
      privacy?: string;
      type?: string;
      limit?: number;
    },
  ): Promise<InfiniteScrollResult<GroupEntity>> {
    const limit = Math.min(filters?.limit || 20, 100);

    const query = this.groupRepo.createQueryBuilder('group').where('group.isActive = :isActive', { isActive: true });

    if (filters?.privacy) {
      query.andWhere('group.privacy = :privacy', { privacy: filters.privacy });
    }

    if (filters?.type) {
      query.andWhere('group.type = :type', { type: filters.type });
    }

    if (cursor) {
      query.andWhere('group.createdAt < :cursor', { cursor: new Date(cursor) });
    }

    query.orderBy('group.memberCount', 'DESC').addOrderBy('group.createdAt', 'DESC').limit(limit + 1);

    const items = await query.getMany();
    const hasMore = items.length > limit;
    const resultItems = hasMore ? items.slice(0, limit) : items;

    return {
      items: resultItems,
      nextCursor: hasMore ? resultItems[resultItems.length - 1].createdAt.toISOString() : null,
      hasMore,
    };
  }

  /**
   * Autocomplete suggestions
   */
  async autocomplete(query: string, type: 'issue' | 'group' | 'user' = 'issue'): Promise<string[]> {
    const limit = 10;

    if (type === 'issue') {
      const issues = await this.issueRepo
        .createQueryBuilder('issue')
        .select('issue.title')
        .where('issue.title ILIKE :query', { query: `${query}%` })
        .limit(limit)
        .getMany();

      return issues.map((i) => i.title);
    } else if (type === 'group') {
      const groups = await this.groupRepo
        .createQueryBuilder('group')
        .select('group.name')
        .where('group.name ILIKE :query', { query: `${query}%` })
        .limit(limit)
        .getMany();

      return groups.map((g) => g.name);
    } else {
      const users = await this.userRepo
        .createQueryBuilder('user')
        .select('user.displayName')
        .where('user.displayName ILIKE :query', { query: `${query}%` })
        .limit(limit)
        .getMany();

      return users.map((u) => u.displayName).filter(Boolean);
    }
  }

  /**
   * Trending searches (Redis-backed)
   */
  async getTrendingSearches(limit: number = 10): Promise<string[]> {
    // TODO: Implement with Redis sorted set
    // For now, return mock data
    return [
      'road repair',
      'water supply',
      'street lights',
      'garbage collection',
      'park maintenance',
    ].slice(0, limit);
  }

  /**
   * Calculate relevance score (simple TF-IDF-like)
   */
  private calculateRelevance(query: string, title: string, description?: string): number {
    const queryLower = query.toLowerCase();
    const titleLower = title.toLowerCase();
    const descLower = (description || '').toLowerCase();

    let score = 0;

    // Exact match in title = highest score
    if (titleLower === queryLower) score += 100;
    else if (titleLower.includes(queryLower)) score += 50;

    // Word match in title
    const queryWords = queryLower.split(' ');
    queryWords.forEach((word) => {
      if (titleLower.includes(word)) score += 10;
      if (descLower.includes(word)) score += 5;
    });

    // Position bonus (earlier = better)
    const titleIndex = titleLower.indexOf(queryLower);
    if (titleIndex >= 0) {
      score += Math.max(0, 20 - titleIndex);
    }

    return score;
  }
}
