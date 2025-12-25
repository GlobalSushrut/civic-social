import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { createHash } from 'crypto';
import { IssueDisputeEntity } from '../entities/issue-dispute.entity';
import { IssueDisputeEvidenceEntity } from '../entities/issue-dispute-evidence.entity';
import { IssueDisputeDecisionEntity } from '../entities/issue-dispute-decision.entity';
import { EventLogEntity } from '../entities/event-log.entity';
import { IssueEntity } from '../entities/issue.entity';

@Injectable()
export class DisputesService {
  constructor(
    @InjectRepository(IssueDisputeEntity)
    private readonly disputeRepo: Repository<IssueDisputeEntity>,
    @InjectRepository(IssueDisputeEvidenceEntity)
    private readonly evidenceRepo: Repository<IssueDisputeEvidenceEntity>,
    @InjectRepository(IssueDisputeDecisionEntity)
    private readonly decisionRepo: Repository<IssueDisputeDecisionEntity>,
    @InjectRepository(EventLogEntity)
    private readonly eventRepo: Repository<EventLogEntity>,
    @InjectRepository(IssueEntity)
    private readonly issueRepo: Repository<IssueEntity>,
  ) {}

  async openDispute(data: {
    issueId: string;
    openedByProfileId: string;
    reason: string;
  }): Promise<IssueDisputeEntity> {
    const issue = await this.issueRepo.findOne({ where: { id: data.issueId } });
    if (!issue) throw new NotFoundException('Issue not found');

    const dispute = this.disputeRepo.create({
      issueId: data.issueId,
      openedByProfileId: data.openedByProfileId,
      reason: data.reason,
      status: 'open',
    });

    const saved = await this.disputeRepo.save(dispute);

    await this.appendEvent('issue_dispute_open', {
      disputeId: saved.id,
      issueId: saved.issueId,
      openedByProfileId: saved.openedByProfileId,
    }, data.openedByProfileId);

    return saved;
  }

  async addEvidence(data: {
    disputeId: string;
    submittedByProfileId: string;
    kind: string;
    uri: string;
    sha256?: string;
    metadata?: any;
  }): Promise<IssueDisputeEvidenceEntity> {
    const dispute = await this.disputeRepo.findOne({ where: { id: data.disputeId } });
    if (!dispute) throw new NotFoundException('Dispute not found');

    if (dispute.status !== 'open') {
      throw new ForbiddenException('Dispute is not open');
    }

    const evidence = this.evidenceRepo.create({
      disputeId: data.disputeId,
      submittedByProfileId: data.submittedByProfileId,
      kind: data.kind,
      uri: data.uri,
      sha256: data.sha256,
      metadata: data.metadata ?? {},
    });

    const saved = await this.evidenceRepo.save(evidence);

    await this.appendEvent('issue_dispute_evidence_add', {
      disputeId: dispute.id,
      evidenceId: saved.id,
      kind: saved.kind,
    }, data.submittedByProfileId);

    return saved;
  }

  async decideDispute(data: {
    disputeId: string;
    decidedByProfileId: string;
    decidedByVerificationLevel?: string;
    decision: 'uphold' | 'overturn' | 'needs_more_info';
    note?: string;
  }): Promise<{ dispute: IssueDisputeEntity; decision: IssueDisputeDecisionEntity }> {
    const dispute = await this.disputeRepo.findOne({ where: { id: data.disputeId } });
    if (!dispute) throw new NotFoundException('Dispute not found');

    const level = (data.decidedByVerificationLevel || '').toLowerCase();
    const allowed = level === 'council' || level === 'authority';
    if (!allowed) {
      throw new ForbiddenException('Insufficient verification level to decide disputes');
    }

    if (dispute.status !== 'open') {
      throw new ForbiddenException('Dispute is not open');
    }

    const decision = this.decisionRepo.create({
      disputeId: dispute.id,
      decidedByProfileId: data.decidedByProfileId,
      decision: data.decision,
      note: data.note,
    });

    const savedDecision = await this.decisionRepo.save(decision);

    if (data.decision === 'overturn') {
      await this.issueRepo.update(dispute.issueId, { verificationLevel: 'unverified' });
    }

    dispute.status = 'closed';
    await this.disputeRepo.save(dispute);

    await this.appendEvent('issue_dispute_decide', {
      disputeId: dispute.id,
      issueId: dispute.issueId,
      decision: savedDecision.decision,
    }, data.decidedByProfileId);

    return { dispute, decision: savedDecision };
  }

  async getDispute(disputeId: string) {
    const dispute = await this.disputeRepo.findOne({ where: { id: disputeId } });
    if (!dispute) throw new NotFoundException('Dispute not found');

    const evidence = await this.evidenceRepo.find({
      where: { disputeId },
      order: { createdAt: 'ASC' },
    });

    const decisions = await this.decisionRepo.find({
      where: { disputeId },
      order: { createdAt: 'ASC' },
    });

    return { dispute, evidence, decisions };
  }

  async listDisputes(filters: {
    issueId?: string;
    status?: string;
    limit?: number;
    cursor?: string;
  }) {
    const qb = this.disputeRepo.createQueryBuilder('d');

    if (filters.issueId) {
      qb.where('d.issueId = :issueId', { issueId: filters.issueId });
    }

    if (filters.status) {
      qb.andWhere('d.status = :status', { status: filters.status });
    }

    if (filters.cursor) {
      qb.andWhere('d.createdAt < :cursor', { cursor: new Date(filters.cursor) });
    }

    const limit = Math.min(filters.limit ?? 20, 100);
    qb.orderBy('d.createdAt', 'DESC').limit(limit);

    const disputes = await qb.getMany();

    return {
      disputes,
      nextCursor: disputes.length === limit ? disputes[disputes.length - 1].createdAt.toISOString() : null,
    };
  }

  private async appendEvent(kind: string, payload: any, actor?: string) {
    const prevEvent = await this.eventRepo.findOne({ order: { createdAt: 'DESC' } });
    const prevHash = prevEvent?.eventHash || '0'.repeat(64);
    const payloadJson = JSON.stringify(payload);
    const eventHash = createHash('sha256').update(prevHash + payloadJson).digest('hex');

    const event = this.eventRepo.create({
      id: `evt_${Date.now()}_${Math.random().toString(36).slice(2)}`,
      kind,
      payload: payloadJson,
      actor,
      prevEventHash: prevHash,
      eventHash,
    });

    await this.eventRepo.save(event);
  }
}
