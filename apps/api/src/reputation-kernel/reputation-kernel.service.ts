import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan } from 'typeorm';
import { AdminReputationEntity } from './entities/admin-reputation.entity';
import { GroupReputationEntity } from './entities/group-reputation.entity';
import { ReputationEventEntity } from './entities/reputation-event.entity';
import { ReputationKernelConfig, getReputationKernelConfig } from './reputation-kernel.config';
import { DimensionService } from './services/dimension.service';
import { ContextService } from './services/context.service';
import { CalculationService } from './services/calculation.service';

interface TrustVector {
  trustScore: number;
  confidence: number;
  riskFlags: Record<string, boolean>;
}

@Injectable()
export class ReputationKernelService {
  private readonly logger = new Logger(ReputationKernelService.name);
  
  // Configuration
  private readonly config: ReputationKernelConfig;

  constructor(
    @InjectRepository(AdminReputationEntity)
    private adminReputationRepo: Repository<AdminReputationEntity>,
    
    @InjectRepository(GroupReputationEntity)
    private groupReputationRepo: Repository<GroupReputationEntity>,
    
    @InjectRepository(ReputationEventEntity)
    private reputationEventRepo: Repository<ReputationEventEntity>,

    private readonly dimensionService: DimensionService,
    private readonly contextService: ContextService,
    private readonly calculationService: CalculationService,
  ) {
    // Load configuration
    this.config = getReputationKernelConfig();
    this.logger.log(`Reputation Kernel initialized with decay factor: ${this.config.decayFactorDays}`);
  }

  /**
   * Record a reputation event for an admin or group
   */
  async recordEvent(
    entityType: 'admin' | 'group',
    entityId: string,
    eventType: string,
    eventData: Record<string, any>,
  ): Promise<void> {
    // Create event record
    await this.reputationEventRepo.save({
      entityType,
      entityId,
      eventType,
      eventData,
      weight: 1.0, // Initial weight is 1.0, will decay over time
    });

    // Trigger recalculation
    if (entityType === 'admin') {
      await this.recalculateAdminReputation(entityId);
    } else {
      await this.recalculateGroupReputation(entityId);
    }
  }

  /**
   * Get admin reputation
   */
  async getAdminReputation(userId: string): Promise<AdminReputationEntity> {
    let reputation = await this.adminReputationRepo.findOne({ where: { userId } });
    
    if (!reputation) {
      // Create new reputation record with default values
      reputation = await this.adminReputationRepo.save({
        userId,
        trustScore: 50,
        confidence: 0.1,
        reputationBand: 'B',
      });
    }
    
    return reputation;
  }

  /**
   * Get group reputation
   */
  async getGroupReputation(groupId: string): Promise<GroupReputationEntity> {
    let reputation = await this.groupReputationRepo.findOne({ where: { groupId } });
    
    if (!reputation) {
      // Create new reputation record with default values
      reputation = await this.groupReputationRepo.save({
        groupId,
        trustScore: 50,
        confidence: 0.1,
        reputationBand: 'B',
      });
    }
    
    return reputation;
  }

  /**
   * Recalculate admin reputation based on events
   */
  async recalculateAdminReputation(userId: string): Promise<AdminReputationEntity> {
    const reputation = await this.getAdminReputation(userId);
    const now = new Date();
    
    // Get all events for this admin
    const events = await this.reputationEventRepo.find({
      where: {
        entityType: 'admin',
        entityId: userId,
      },
      order: { timestamp: 'DESC' },
    });
    
    // Apply time decay to events
    const weightedEvents = events.map(event => {
      const ageInDays = (now.getTime() - event.timestamp.getTime()) / (1000 * 60 * 60 * 24);
      const weight = Math.exp(-this.config.decayFactorDays * ageInDays);
      return { ...event, weight };
    });
    
    // Update event weights in database (batch update for performance)
    await Promise.all(
      weightedEvents.map(event => 
        this.reputationEventRepo.update(event.id, { weight: event.weight })
      )
    );
    
    // Calculate metrics
    const metrics = this.calculateAdminMetrics(weightedEvents);
    
    // Calculate trust score
    const trustVector = this.calculateAdminTrustVector(metrics);
    
    // Update reputation record
    const updatedReputation = {
      ...reputation,
      ...metrics,
      trustScore: trustVector.trustScore,
      confidence: trustVector.confidence,
      riskFlags: trustVector.riskFlags,
      reputationBand: this.getBandFromScore(trustVector.trustScore),
      lastCalculatedAt: now,
    };
    
    await this.adminReputationRepo.save(updatedReputation);
    return updatedReputation;
  }

  /**
   * Recalculate group reputation based on events
   */
  async recalculateGroupReputation(groupId: string): Promise<GroupReputationEntity> {
    const reputation = await this.getGroupReputation(groupId);
    const now = new Date();
    
    // Get all events for this group
    const events = await this.reputationEventRepo.find({
      where: {
        entityType: 'group',
        entityId: groupId,
      },
      order: { timestamp: 'DESC' },
    });
    
    // Apply time decay to events
    const weightedEvents = events.map(event => {
      const ageInDays = (now.getTime() - event.timestamp.getTime()) / (1000 * 60 * 60 * 24);
      const weight = Math.exp(-this.config.decayFactorDays * ageInDays);
      return { ...event, weight };
    });
    
    // Update event weights in database (batch update for performance)
    await Promise.all(
      weightedEvents.map(event => 
        this.reputationEventRepo.update(event.id, { weight: event.weight })
      )
    );
    
    // Calculate metrics
    const metrics = this.calculateGroupMetrics(weightedEvents);
    
    // Calculate trust score
    const trustVector = this.calculateGroupTrustVector(metrics);
    
    // Update reputation record
    const updatedReputation = {
      ...reputation,
      ...metrics,
      trustScore: trustVector.trustScore,
      confidence: trustVector.confidence,
      riskFlags: trustVector.riskFlags,
      reputationBand: this.getBandFromScore(trustVector.trustScore),
      lastCalculatedAt: now,
    };
    
    await this.groupReputationRepo.save(updatedReputation);
    return updatedReputation;
  }

  /**
   * Calculate admin metrics from events
   */
  private calculateAdminMetrics(events: (ReputationEventEntity & { weight: number })[]): Partial<AdminReputationEntity> {
    // Initialize metrics
    const metrics: Partial<AdminReputationEntity> = {
      decisionsTotal: 0,
      decisionsConfirmed: 0,
      decisionsOverturned: 0,
      disputesTotal: 0,
      disputesUpheld: 0,
      disputesOverturned: 0,
      medianResponseTimeMs: 0,
      evidenceMetrics: {
        hasPhotoRate: 0,
        hasLocationRate: 0,
        hasContextRate: 0,
        mlScore: 0,
      },
      abuseFlags: [],
    };
    
    // Process events to calculate metrics
    const decisionEvents = events.filter(e => 
      e.eventType === 'decision_made' || 
      e.eventType === 'decision_confirmed' || 
      e.eventType === 'decision_overturned'
    );
    
    const disputeEvents = events.filter(e => 
      e.eventType === 'dispute_created' || 
      e.eventType === 'dispute_upheld' || 
      e.eventType === 'dispute_overturned'
    );
    
    const responseTimeEvents = events.filter(e => e.eventType === 'response_time_recorded');
    const evidenceEvents = events.filter(e => e.eventType === 'evidence_submitted');
    const abuseFlagEvents = events.filter(e => e.eventType === 'abuse_flag');
    
    // Calculate decision metrics
    metrics.decisionsTotal = decisionEvents.filter(e => e.eventType === 'decision_made').length;
    metrics.decisionsConfirmed = decisionEvents.filter(e => e.eventType === 'decision_confirmed').length;
    metrics.decisionsOverturned = decisionEvents.filter(e => e.eventType === 'decision_overturned').length;
    
    // Calculate dispute metrics
    metrics.disputesTotal = disputeEvents.filter(e => e.eventType === 'dispute_created').length;
    metrics.disputesUpheld = disputeEvents.filter(e => e.eventType === 'dispute_upheld').length;
    metrics.disputesOverturned = disputeEvents.filter(e => e.eventType === 'dispute_overturned').length;
    
    // Calculate approval accuracy
    const epsilon = 0.0001; // Prevent division by zero
    metrics.approvalAccuracy = metrics.decisionsTotal > 0 
      ? metrics.decisionsConfirmed / (metrics.decisionsConfirmed + metrics.decisionsOverturned + epsilon) 
      : 0;
    
    // Calculate dispute outcome score
    metrics.disputeOutcomeScore = metrics.disputesTotal > 0 
      ? metrics.disputesUpheld / (metrics.disputesTotal + epsilon) 
      : 0;
    
    // Calculate response time SLA
    if (responseTimeEvents.length > 0) {
      const responseTimes = responseTimeEvents.map(e => e.eventData.responseTimeMs);
      responseTimes.sort((a, b) => a - b);
      metrics.medianResponseTimeMs = responseTimes[Math.floor(responseTimes.length / 2)];
      
      // Target response time: 5 minutes (300,000 ms)
      const targetResponseTime = 300000;
      metrics.responseTimeSLA = Math.min(1, targetResponseTime / (metrics.medianResponseTimeMs + epsilon));
    }
    
    // Calculate evidence quality score
    if (evidenceEvents.length > 0) {
      let hasPhotoCount = 0;
      let hasLocationCount = 0;
      let hasContextCount = 0;
      let mlScoreSum = 0;
      
      evidenceEvents.forEach(e => {
        if (e.eventData.hasPhoto) hasPhotoCount++;
        if (e.eventData.hasLocation) hasLocationCount++;
        if (e.eventData.hasContext) hasContextCount++;
        if (e.eventData.mlScore) mlScoreSum += e.eventData.mlScore;
      });
      
      metrics.evidenceMetrics = {
        hasPhotoRate: hasPhotoCount / evidenceEvents.length,
        hasLocationRate: hasLocationCount / evidenceEvents.length,
        hasContextRate: hasContextCount / evidenceEvents.length,
        mlScore: mlScoreSum / evidenceEvents.length,
      };
      
      // Calculate overall evidence quality score (0-100)
      metrics.evidenceQualityScore = 
        (metrics.evidenceMetrics.hasPhotoRate * 30) + 
        (metrics.evidenceMetrics.hasLocationRate * 30) + 
        (metrics.evidenceMetrics.hasContextRate * 20) + 
        (metrics.evidenceMetrics.mlScore * 20);
    }
    
    // Process abuse flags
    metrics.abuseFlags = abuseFlagEvents.map(e => ({
      type: e.eventData.type,
      severity: e.eventData.severity,
      timestamp: e.timestamp,
      details: e.eventData.details,
    }));
    
    // Calculate abuse penalty (0-40)
    const abuseSeveritySum = metrics.abuseFlags.reduce((sum, flag) => sum + flag.severity, 0);
    metrics.abusePenalty = Math.min(40, abuseSeveritySum);
    
    return metrics;
  }

  /**
   * Calculate group metrics from events
   */
  private calculateGroupMetrics(events: (ReputationEventEntity & { weight: number })[]): Partial<GroupReputationEntity> {
    // Initialize metrics
    const metrics: Partial<GroupReputationEntity> = {
      postsTotal: 0,
      postsConfirmed: 0,
      disputesTotal: 0,
      activeUsers: 0,
      usersWithViolations: 0,
      usersWithMultipleViolations: 0,
      moderationDistribution: {},
      ageInDays: 0,
      membershipVariance: 0,
    };
    
    // Process events to calculate metrics
    const postEvents = events.filter(e => 
      e.eventType === 'post_created' || 
      e.eventType === 'post_confirmed'
    );
    
    const disputeEvents = events.filter(e => e.eventType === 'dispute_created');
    const userEvents = events.filter(e => e.eventType === 'user_active');
    const violationEvents = events.filter(e => e.eventType === 'violation_recorded');
    const moderationEvents = events.filter(e => e.eventType === 'moderation_action');
    const membershipEvents = events.filter(e => e.eventType === 'membership_change');
    const creationEvent = events.find(e => e.eventType === 'group_created');
    
    // Calculate post metrics
    metrics.postsTotal = postEvents.filter(e => e.eventType === 'post_created').length;
    metrics.postsConfirmed = postEvents.filter(e => e.eventType === 'post_confirmed').length;
    
    // Calculate dispute metrics
    metrics.disputesTotal = disputeEvents.length;
    
    // Calculate user metrics
    const activeUserIds = new Set(userEvents.map(e => e.eventData.userId));
    metrics.activeUsers = activeUserIds.size;
    
    // Calculate violation metrics
    const userViolations: Record<string, number> = {};
    violationEvents.forEach(e => {
      const userId = e.eventData.userId;
      userViolations[userId] = (userViolations[userId] || 0) + 1;
    });
    
    metrics.usersWithViolations = Object.keys(userViolations).length;
    metrics.usersWithMultipleViolations = Object.values(userViolations).filter(count => count > 1).length;
    
    // Calculate moderation distribution
    moderationEvents.forEach(e => {
      const moderatorId = e.eventData.moderatorId;
      metrics.moderationDistribution[moderatorId] = (metrics.moderationDistribution[moderatorId] || 0) + 1;
    });
    
    // Calculate age in days
    if (creationEvent) {
      const now = new Date();
      metrics.ageInDays = (now.getTime() - creationEvent.timestamp.getTime()) / (1000 * 60 * 60 * 24);
    }
    
    // Calculate membership variance (measure of stability)
    if (membershipEvents.length > 0) {
      // Group events by day
      const membershipByDay: Record<string, number> = {};
      membershipEvents.forEach(e => {
        const day = e.timestamp.toISOString().split('T')[0];
        const change = e.eventData.joined ? 1 : -1;
        membershipByDay[day] = (membershipByDay[day] || 0) + change;
      });
      
      // Calculate variance of daily changes
      const changes = Object.values(membershipByDay);
      const mean = changes.reduce((sum, val) => sum + val, 0) / changes.length;
      const squaredDiffs = changes.map(val => Math.pow(val - mean, 2));
      metrics.membershipVariance = squaredDiffs.reduce((sum, val) => sum + val, 0) / changes.length;
    }
    
    // Calculate derived metrics
    
    // Member confirmation rate (0-1)
    const epsilon = 0.0001; // Prevent division by zero
    metrics.memberConfirmationRate = metrics.postsTotal > 0 
      ? metrics.postsConfirmed / (metrics.postsTotal + epsilon) 
      : 0;
    
    // Dispute rate per 1000 posts
    metrics.disputeRate = metrics.postsTotal > 0 
      ? (metrics.disputesTotal / (metrics.postsTotal / 1000 + epsilon)) 
      : 0;
    
    // Repeat offender rate (0-1)
    metrics.repeatOffenderRate = metrics.activeUsers > 0 
      ? metrics.usersWithMultipleViolations / (metrics.activeUsers + epsilon) 
      : 0;
    
    // Calculate moderator diversity (entropy-based)
    if (Object.keys(metrics.moderationDistribution).length > 0) {
      const totalActions = Object.values(metrics.moderationDistribution).reduce((sum, count) => sum + count, 0);
      const probabilities = Object.values(metrics.moderationDistribution).map(count => count / totalActions);
      const entropy = probabilities.reduce((sum, p) => sum - p * Math.log(p), 0);
      const maxEntropy = Math.log(Object.keys(metrics.moderationDistribution).length);
      metrics.moderatorDiversity = maxEntropy > 0 ? entropy / maxEntropy : 0;
    }
    
    // Calculate stability score (0-100)
    // Age component: max 50 points at 365 days
    const ageScore = Math.min(50, metrics.ageInDays / 365 * 50);
    
    // Variance component: max 50 points at low variance
    const variancePenalty = Math.min(50, metrics.membershipVariance * 10);
    metrics.stabilityScore = ageScore + (50 - variancePenalty);
    
    // Calculate content health score
    metrics.contentHealthScore = {
      memberConfirmation: metrics.memberConfirmationRate * 100,
      disputeRate: Math.max(0, 100 - metrics.disputeRate * 2), // Lower dispute rate is better
      repeatOffenders: Math.max(0, 100 - metrics.repeatOffenderRate * 200), // Lower repeat offender rate is better
      overall: 0, // Will be calculated below
    };
    
    metrics.contentHealthScore.overall = 
      this.config.contentHealthWeights.memberConfirmation * metrics.contentHealthScore.memberConfirmation +
      this.config.contentHealthWeights.disputeRate * metrics.contentHealthScore.disputeRate +
      this.config.contentHealthWeights.repeatOffenders * metrics.contentHealthScore.repeatOffenders;
    
    // Calculate governance score
    metrics.governanceScore = {
      moderatorDiversity: metrics.moderatorDiversity * 100,
      stability: metrics.stabilityScore,
      overall: 0, // Will be calculated below
    };
    
    metrics.governanceScore.overall = 
      this.config.governanceWeights.moderatorDiversity * metrics.governanceScore.moderatorDiversity +
      this.config.governanceWeights.stability * metrics.governanceScore.stability;
    
    return metrics;
  }

  /**
   * Calculate admin trust vector from metrics
   */
  private calculateAdminTrustVector(metrics: Partial<AdminReputationEntity>): TrustVector {
    // Initialize trust vector
    const trustVector: TrustVector = {
      trustScore: 50,
      confidence: 0.1,
      riskFlags: {},
    };
    
    // Calculate raw trust score
    let rawScore = 0;
    
    // Component 1: Approval accuracy
    const approvalScore = (metrics.approvalAccuracy || 0) * 100;
    
    // Component 2: Dispute outcome
    const disputeScore = (metrics.disputeOutcomeScore || 0) * 100;
    
    // Component 3: Response time SLA
    const slaScore = (metrics.responseTimeSLA || 0) * 100;
    
    // Component 4: Evidence quality
    const evidenceScore = metrics.evidenceQualityScore || 0;
    
    // Calculate weighted score using config weights
    rawScore = 
      this.config.adminWeights.approvalAccuracy * approvalScore +
      this.config.adminWeights.disputeOutcome * disputeScore +
      this.config.adminWeights.responseTime * slaScore +
      this.config.adminWeights.evidenceQuality * evidenceScore;
    
    // Apply abuse penalty
    rawScore -= metrics.abusePenalty || 0;
    
    // Calculate confidence based on volume
    const decisionsTotal = metrics.decisionsTotal || 0;
    trustVector.confidence = 1 - Math.exp(-this.config.confidenceGrowthFactor * decisionsTotal);
    
    // Apply confidence to pull score toward neutral if low confidence
    if (trustVector.confidence < 0.5) {
      rawScore = 50 + (rawScore - 50) * trustVector.confidence;
    }
    
    // Clamp score to 0-100 range
    trustVector.trustScore = Math.max(0, Math.min(100, rawScore));
    
    // Set risk flags
    if ((metrics.abuseFlags || []).length > 0) {
      trustVector.riskFlags.has_abuse_flags = true;
    }
    
    if (metrics.approvalAccuracy !== undefined && metrics.approvalAccuracy < 0.5) {
      trustVector.riskFlags.low_accuracy = true;
    }
    
    return trustVector;
  }

  /**
   * Calculate group trust vector from metrics
   */
  private calculateGroupTrustVector(metrics: Partial<GroupReputationEntity>): TrustVector {
    // Initialize trust vector
    const trustVector: TrustVector = {
      trustScore: 50,
      confidence: 0.1,
      riskFlags: {},
    };
    
    // Calculate raw trust score
    let rawScore = 0;
    
    // Component 1: Content health
    const contentHealthScore = metrics.contentHealthScore?.overall || 0;
    
    // Component 2: Governance
    const governanceScore = metrics.governanceScore?.overall || 0;
    
    // Calculate weighted score using config weights
    rawScore = 
      this.config.groupWeights.contentHealth * contentHealthScore +
      this.config.groupWeights.governance * governanceScore;
    
    // Calculate confidence based on volume
    const postsTotal = metrics.postsTotal || 0;
    trustVector.confidence = 1 - Math.exp(-this.config.confidenceGrowthFactor * postsTotal / 5); // Adjust for higher volume
    
    // Apply confidence to pull score toward neutral if low confidence
    if (trustVector.confidence < 0.5) {
      rawScore = 50 + (rawScore - 50) * trustVector.confidence;
    }
    
    // Clamp score to 0-100 range
    trustVector.trustScore = Math.max(0, Math.min(100, rawScore));
    
    // Set risk flags
    if ((metrics.moderatorDiversity || 0) < 0.3) {
      trustVector.riskFlags.low_moderator_diversity = true;
    }
    
    if ((metrics.repeatOffenderRate || 0) > 0.1) {
      trustVector.riskFlags.high_repeat_offenders = true;
    }
    
    if ((metrics.disputeRate || 0) > 50) {
      trustVector.riskFlags.high_dispute_rate = true;
    }
    
    return trustVector;
  }

  /**
   * Get reputation band from score
   */
  private getBandFromScore(score: number): string {
    if (score >= this.config.reputationBands.S) return 'S';
    if (score >= this.config.reputationBands.A) return 'A';
    if (score >= this.config.reputationBands.B) return 'B';
    if (score >= this.config.reputationBands.C) return 'C';
    return 'D';
  }

  /**
   * Schedule periodic recalculation of all reputations
   * This should be called by a cron job
   */
  async recalculateAllReputations(): Promise<void> {
    const cutoffDate = new Date();
    cutoffDate.setHours(cutoffDate.getHours() - 24);
    
    // Find admins that need recalculation
    const adminsToUpdate = await this.adminReputationRepo.find({
      where: {
        lastCalculatedAt: LessThan(cutoffDate),
      },
      take: 100, // Process in batches
    });
    
    // Find groups that need recalculation
    const groupsToUpdate = await this.groupReputationRepo.find({
      where: {
        lastCalculatedAt: LessThan(cutoffDate),
      },
      take: 100, // Process in batches
    });
    
    // Recalculate in parallel
    await Promise.all([
      ...adminsToUpdate.map(admin => this.recalculateAdminReputation(admin.userId)),
      ...groupsToUpdate.map(group => this.recalculateGroupReputation(group.groupId)),
    ]);
    
    this.logger.log(`Recalculated ${adminsToUpdate.length} admin and ${groupsToUpdate.length} group reputations`);
  }
}
