import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { VoteEntity } from '../entities/vote.entity';
import { VoteCastEntity } from '../entities/vote-cast.entity';
import { GroupMemberEntity } from '../entities/group-member.entity';
import { getVotingWeight } from '../rbac/roles';

@Injectable()
export class VotingService {
  constructor(
    @InjectRepository(VoteEntity) private voteRepo: Repository<VoteEntity>,
    @InjectRepository(VoteCastEntity) private voteCastRepo: Repository<VoteCastEntity>,
    @InjectRepository(GroupMemberEntity) private memberRepo: Repository<GroupMemberEntity>,
  ) {}

  /**
   * Create a vote/proposal
   */
  async createVote(data: {
    groupId: string;
    creatorDid: string;
    title: string;
    description: string;
    voteType: string;
    options: any[];
    endsAt: Date;
    quorumPercentage?: number;
    linkedIssueId?: string;
  }) {
    // Verify creator is member
    const member = await this.memberRepo.findOne({
      where: { groupId: data.groupId, userId: data.creatorDid, status: 'active' },
    });
    if (!member) throw new ForbiddenException('Not a member of this group');

    // Create vote
    const vote = this.voteRepo.create({
      id: `vote_${Date.now()}_${Math.random().toString(36).slice(2)}`,
      groupId: data.groupId,
      creatorDid: data.creatorDid,
      title: data.title,
      description: data.description,
      voteType: data.voteType,
      options: data.options,
      endsAt: data.endsAt,
      quorumPercentage: data.quorumPercentage || 30,
      linkedIssueId: data.linkedIssueId,
      status: 'active',
    });

    await this.voteRepo.save(vote);
    return vote;
  }

  /**
   * Cast a vote
   */
  async castVote(data: {
    voteId: string;
    voterDid: string;
    selection: any;
    signature: string;
    castTimestamp: number;
    role: string;
    verificationLevel: number;
  }) {
    // Get vote
    const vote = await this.voteRepo.findOne({ where: { id: data.voteId } });
    if (!vote) throw new NotFoundException('Vote not found');

    // Check if vote is still active
    if (vote.status !== 'active') {
      throw new BadRequestException('Vote is not active');
    }

    if (new Date() > vote.endsAt) {
      throw new BadRequestException('Vote has ended');
    }

    // Check if already voted
    const existing = await this.voteCastRepo.findOne({
      where: { voteId: data.voteId, voterDid: data.voterDid },
    });
    if (existing) throw new BadRequestException('Already voted');

    // Verify voter is member
    const member = await this.memberRepo.findOne({
      where: { groupId: vote.groupId, userId: data.voterDid, status: 'active' },
    });
    if (!member) throw new ForbiddenException('Not a member of this group');

    // Calculate voting weight
    const weight = getVotingWeight(data.role, data.verificationLevel);

    // Cast vote
    const voteCast = this.voteCastRepo.create({
      id: `cast_${Date.now()}_${Math.random().toString(36).slice(2)}`,
      voteId: data.voteId,
      voterDid: data.voterDid,
      selection: data.selection,
      weight,
      signature: data.signature,
      castTimestamp: data.castTimestamp,
    });

    await this.voteCastRepo.save(voteCast);

    // Update vote totals
    await this.voteRepo.increment({ id: data.voteId }, 'totalVotes', 1);
    await this.voteRepo.increment({ id: data.voteId }, 'totalWeight', weight);

    // Check quorum
    await this.checkQuorum(data.voteId);

    return voteCast;
  }

  /**
   * Get vote results
   */
  async getResults(voteId: string) {
    const vote = await this.voteRepo.findOne({ where: { id: voteId } });
    if (!vote) throw new NotFoundException('Vote not found');

    const casts = await this.voteCastRepo.find({ where: { voteId } });

    // Calculate results based on vote type
    let results: any;

    if (vote.voteType === 'single') {
      // Single choice - count votes per option
      results = vote.options.map((option: any) => {
        const votes = casts.filter((c: any) => c.selection === option.id);
        const totalWeight = votes.reduce((sum, v) => sum + v.weight, 0);
        return {
          option,
          votes: votes.length,
          weight: totalWeight,
          percentage: vote.totalWeight > 0 ? (totalWeight / vote.totalWeight) * 100 : 0,
        };
      });
    } else if (vote.voteType === 'multiple') {
      // Multiple choice - count votes per option
      results = vote.options.map((option: any) => {
        const votes = casts.filter((c: any) => c.selection.includes(option.id));
        const totalWeight = votes.reduce((sum, v) => sum + v.weight, 0);
        return {
          option,
          votes: votes.length,
          weight: totalWeight,
        };
      });
    }

    return {
      vote,
      results,
      totalVotes: vote.totalVotes,
      totalWeight: vote.totalWeight,
      quorumMet: vote.quorumMet,
    };
  }

  /**
   * Close vote
   */
  async closeVote(voteId: string, closerDid: string) {
    const vote = await this.voteRepo.findOne({ where: { id: voteId } });
    if (!vote) throw new NotFoundException('Vote not found');

    // Only creator or admin can close
    // TODO: Add admin check

    const results = await this.getResults(voteId);

    await this.voteRepo.update(voteId, {
      status: 'closed',
      results: results.results,
    });

    return this.voteRepo.findOne({ where: { id: voteId } });
  }

  /**
   * Check if quorum is met
   */
  private async checkQuorum(voteId: string) {
    const vote = await this.voteRepo.findOne({ where: { id: voteId } });
    if (!vote) return;

    // Get total group members
    const totalMembers = await this.memberRepo.count({
      where: { groupId: vote.groupId, status: 'active' },
    });

    const participationRate = (vote.totalVotes / totalMembers) * 100;

    if (participationRate >= vote.quorumPercentage) {
      await this.voteRepo.update(voteId, { quorumMet: true });
    }
  }

  /**
   * Get active votes for group
   */
  async getActiveVotes(groupId: string) {
    return this.voteRepo.find({
      where: { groupId, status: 'active' },
      order: { endsAt: 'ASC' },
    });
  }
}
