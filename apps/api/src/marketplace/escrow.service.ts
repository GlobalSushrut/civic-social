import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MarketplaceListingEntity } from '../entities/marketplace-listing.entity';
import * as crypto from 'crypto';

/**
 * Automated Escrow System
 * - Bid automation and acceptance
 * - Escrow creation and management
 * - Automated release conditions
 * - Dispute handling like Fiverr/eBay
 * - Refund processing
 */

export interface EscrowAccount {
  id: string;
  transactionId: string;
  buyerId: string;
  sellerId: string;
  amount: number;
  currency: string;
  status: EscrowStatus;
  conditions: EscrowCondition[];
  createdAt: Date;
  releaseAt?: Date;
  releasedAt?: Date;
}

export enum EscrowStatus {
  PENDING = 'pending',
  FUNDED = 'funded',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  DISPUTED = 'disputed',
  REFUNDED = 'refunded',
  RELEASED = 'released',
}

export interface EscrowCondition {
  type: 'time' | 'confirmation' | 'delivery' | 'milestone';
  value: any;
  met: boolean;
  metAt?: Date;
}

export interface Bid {
  id: string;
  listingId: string;
  bidderId: string;
  amount: number;
  message?: string;
  status: 'pending' | 'accepted' | 'rejected' | 'outbid' | 'expired';
  autoAccept: boolean;
  expiresAt: Date;
  createdAt: Date;
}

export interface Dispute {
  id: string;
  escrowId: string;
  initiatedBy: string;
  reason: string;
  evidence: DisputeEvidence[];
  status: 'open' | 'under_review' | 'resolved' | 'escalated';
  resolution?: DisputeResolution;
  createdAt: Date;
  resolvedAt?: Date;
}

export interface DisputeEvidence {
  type: 'text' | 'image' | 'document';
  content: string;
  uploadedBy: string;
  uploadedAt: Date;
}

export interface DisputeResolution {
  decision: 'buyer_favor' | 'seller_favor' | 'split' | 'refund';
  amount: number;
  reason: string;
  decidedBy: string;
  decidedAt: Date;
}

@Injectable()
export class EscrowService {
  private escrowAccounts: Map<string, EscrowAccount> = new Map();
  private bids: Map<string, Bid> = new Map();
  private disputes: Map<string, Dispute> = new Map();

  constructor(
    @InjectRepository(MarketplaceListingEntity)
    private listingRepository: Repository<MarketplaceListingEntity>,
  ) {
    this.startAutomationWorker();
  }

  /**
   * Create escrow account for transaction
   */
  async createEscrow(data: {
    transactionId: string;
    buyerId: string;
    sellerId: string;
    amount: number;
    currency: string;
    autoReleaseHours?: number;
  }): Promise<EscrowAccount> {
    const escrowId = this.generateId();
    
    const conditions: EscrowCondition[] = [
      {
        type: 'time',
        value: data.autoReleaseHours || 72, // Default 72 hours
        met: false,
      },
      {
        type: 'confirmation',
        value: 'buyer_confirmation',
        met: false,
      },
    ];

    const escrow: EscrowAccount = {
      id: escrowId,
      transactionId: data.transactionId,
      buyerId: data.buyerId,
      sellerId: data.sellerId,
      amount: data.amount,
      currency: data.currency,
      status: EscrowStatus.PENDING,
      conditions,
      createdAt: new Date(),
      releaseAt: new Date(Date.now() + (data.autoReleaseHours || 72) * 3600000),
    };

    this.escrowAccounts.set(escrowId, escrow);
    return escrow;
  }

  /**
   * Fund escrow account
   */
  async fundEscrow(escrowId: string, paymentProof: string): Promise<EscrowAccount> {
    const escrow = this.escrowAccounts.get(escrowId);
    if (!escrow) {
      throw new Error('Escrow not found');
    }

    if (escrow.status !== EscrowStatus.PENDING) {
      throw new Error('Escrow already funded');
    }

    escrow.status = EscrowStatus.FUNDED;
    this.escrowAccounts.set(escrowId, escrow);

    return escrow;
  }

  /**
   * Automated bid processing
   */
  async placeBid(data: {
    listingId: string;
    bidderId: string;
    amount: number;
    message?: string;
    autoAccept?: boolean;
    expiresInHours?: number;
  }): Promise<Bid> {
    const listing = await this.listingRepository.findOne({
      where: { id: data.listingId },
    });

    if (!listing) {
      throw new Error('Listing not found');
    }

    const bidId = this.generateId();
    const bid: Bid = {
      id: bidId,
      listingId: data.listingId,
      bidderId: data.bidderId,
      amount: data.amount,
      message: data.message,
      status: 'pending',
      autoAccept: data.autoAccept || false,
      expiresAt: new Date(Date.now() + (data.expiresInHours || 24) * 3600000),
      createdAt: new Date(),
    };

    this.bids.set(bidId, bid);

    // Check if bid meets auto-accept criteria
    await this.checkAutoAccept(bidId, listing);

    return bid;
  }

  /**
   * Check and process auto-accept conditions
   */
  private async checkAutoAccept(
    bidId: string,
    listing: MarketplaceListingEntity,
  ): Promise<void> {
    const bid = this.bids.get(bidId);
    if (!bid) return;

    // Auto-accept if bid meets or exceeds reserve price
    const reservePrice = listing.price || listing.startingBid || 0;
    
    if (bid.amount >= reservePrice && bid.autoAccept) {
      await this.acceptBid(bidId, listing.profileId);
    }
  }

  /**
   * Accept bid and create escrow
   */
  async acceptBid(bidId: string, sellerId: string): Promise<{
    bid: Bid;
    escrow: EscrowAccount;
  }> {
    const bid = this.bids.get(bidId);
    if (!bid) {
      throw new Error('Bid not found');
    }

    if (bid.status !== 'pending') {
      throw new Error('Bid already processed');
    }

    // Mark other bids as outbid
    for (const [id, otherBid] of this.bids.entries()) {
      if (otherBid.listingId === bid.listingId && id !== bidId) {
        otherBid.status = 'outbid';
        this.bids.set(id, otherBid);
      }
    }

    bid.status = 'accepted';
    this.bids.set(bidId, bid);

    // Create escrow
    const escrow = await this.createEscrow({
      transactionId: this.generateId(),
      buyerId: bid.bidderId,
      sellerId,
      amount: bid.amount,
      currency: 'USD',
      autoReleaseHours: 72,
    });

    return { bid, escrow };
  }

  /**
   * Buyer confirms delivery
   */
  async confirmDelivery(escrowId: string, buyerId: string): Promise<EscrowAccount> {
    const escrow = this.escrowAccounts.get(escrowId);
    if (!escrow) {
      throw new Error('Escrow not found');
    }

    if (escrow.buyerId !== buyerId) {
      throw new Error('Unauthorized');
    }

    // Mark confirmation condition as met
    const confirmCondition = escrow.conditions.find(c => c.type === 'confirmation');
    if (confirmCondition) {
      confirmCondition.met = true;
      confirmCondition.metAt = new Date();
    }

    // Check if all conditions met
    await this.checkReleaseConditions(escrowId);

    return escrow;
  }

  /**
   * Check if escrow can be released
   */
  private async checkReleaseConditions(escrowId: string): Promise<void> {
    const escrow = this.escrowAccounts.get(escrowId);
    if (!escrow) return;

    const allConditionsMet = escrow.conditions.every(c => c.met);

    if (allConditionsMet && escrow.status === EscrowStatus.FUNDED) {
      await this.releaseEscrow(escrowId);
    }
  }

  /**
   * Release escrow to seller
   */
  async releaseEscrow(escrowId: string): Promise<EscrowAccount> {
    const escrow = this.escrowAccounts.get(escrowId);
    if (!escrow) {
      throw new Error('Escrow not found');
    }

    if (escrow.status === EscrowStatus.DISPUTED) {
      throw new Error('Cannot release disputed escrow');
    }

    escrow.status = EscrowStatus.RELEASED;
    escrow.releasedAt = new Date();

    // In production, transfer funds to seller via Stripe
    console.log(`Releasing ${escrow.amount} ${escrow.currency} to seller ${escrow.sellerId}`);

    this.escrowAccounts.set(escrowId, escrow);
    return escrow;
  }

  /**
   * Open dispute
   */
  async openDispute(data: {
    escrowId: string;
    initiatedBy: string;
    reason: string;
    evidence?: DisputeEvidence[];
  }): Promise<Dispute> {
    const escrow = this.escrowAccounts.get(data.escrowId);
    if (!escrow) {
      throw new Error('Escrow not found');
    }

    if (escrow.status === EscrowStatus.RELEASED) {
      throw new Error('Cannot dispute released escrow');
    }

    const disputeId = this.generateId();
    const dispute: Dispute = {
      id: disputeId,
      escrowId: data.escrowId,
      initiatedBy: data.initiatedBy,
      reason: data.reason,
      evidence: data.evidence || [],
      status: 'open',
      createdAt: new Date(),
    };

    escrow.status = EscrowStatus.DISPUTED;
    this.escrowAccounts.set(data.escrowId, escrow);
    this.disputes.set(disputeId, dispute);

    return dispute;
  }

  /**
   * Add evidence to dispute
   */
  async addDisputeEvidence(
    disputeId: string,
    evidence: DisputeEvidence,
  ): Promise<Dispute> {
    const dispute = this.disputes.get(disputeId);
    if (!dispute) {
      throw new Error('Dispute not found');
    }

    dispute.evidence.push(evidence);
    this.disputes.set(disputeId, dispute);

    return dispute;
  }

  /**
   * Resolve dispute (automated or manual)
   */
  async resolveDispute(
    disputeId: string,
    resolution: DisputeResolution,
  ): Promise<Dispute> {
    const dispute = this.disputes.get(disputeId);
    if (!dispute) {
      throw new Error('Dispute not found');
    }

    const escrow = this.escrowAccounts.get(dispute.escrowId);
    if (!escrow) {
      throw new Error('Escrow not found');
    }

    dispute.status = 'resolved';
    dispute.resolution = resolution;
    dispute.resolvedAt = new Date();

    // Execute resolution
    switch (resolution.decision) {
      case 'buyer_favor':
        await this.refundEscrow(dispute.escrowId, escrow.amount);
        break;
      case 'seller_favor':
        await this.releaseEscrow(dispute.escrowId);
        break;
      case 'split':
        await this.splitEscrow(dispute.escrowId, resolution.amount);
        break;
      case 'refund':
        await this.refundEscrow(dispute.escrowId, resolution.amount);
        break;
    }

    this.disputes.set(disputeId, dispute);
    return dispute;
  }

  /**
   * Refund escrow to buyer
   */
  async refundEscrow(escrowId: string, amount: number): Promise<EscrowAccount> {
    const escrow = this.escrowAccounts.get(escrowId);
    if (!escrow) {
      throw new Error('Escrow not found');
    }

    escrow.status = EscrowStatus.REFUNDED;
    
    // In production, process refund via Stripe
    console.log(`Refunding ${amount} ${escrow.currency} to buyer ${escrow.buyerId}`);

    this.escrowAccounts.set(escrowId, escrow);
    return escrow;
  }

  /**
   * Split escrow between buyer and seller
   */
  private async splitEscrow(escrowId: string, sellerAmount: number): Promise<void> {
    const escrow = this.escrowAccounts.get(escrowId);
    if (!escrow) {
      throw new Error('Escrow not found');
    }

    const buyerAmount = escrow.amount - sellerAmount;

    // In production, split via Stripe
    console.log(`Splitting escrow: ${sellerAmount} to seller, ${buyerAmount} to buyer`);

    escrow.status = EscrowStatus.COMPLETED;
    this.escrowAccounts.set(escrowId, escrow);
  }

  /**
   * Automated dispute resolution using ML/rules
   */
  private async autoResolveDispute(disputeId: string): Promise<void> {
    const dispute = this.disputes.get(disputeId);
    if (!dispute) return;

    // Simple rule-based resolution
    const evidenceCount = {
      buyer: dispute.evidence.filter(e => e.uploadedBy === dispute.initiatedBy).length,
      seller: dispute.evidence.filter(e => e.uploadedBy !== dispute.initiatedBy).length,
    };

    let decision: DisputeResolution['decision'];
    
    if (evidenceCount.buyer > evidenceCount.seller * 2) {
      decision = 'buyer_favor';
    } else if (evidenceCount.seller > evidenceCount.buyer * 2) {
      decision = 'seller_favor';
    } else {
      decision = 'split';
    }

    const escrow = this.escrowAccounts.get(dispute.escrowId);
    if (!escrow) return;

    const resolution: DisputeResolution = {
      decision,
      amount: decision === 'split' ? escrow.amount / 2 : escrow.amount,
      reason: 'Automated resolution based on evidence',
      decidedBy: 'system',
      decidedAt: new Date(),
    };

    await this.resolveDispute(disputeId, resolution);
  }

  /**
   * Background worker for automation
   */
  private startAutomationWorker(): void {
    setInterval(() => {
      this.processAutomatedTasks();
    }, 60000); // Run every minute
  }

  /**
   * Process automated tasks
   */
  private async processAutomatedTasks(): Promise<void> {
    const now = new Date();

    // Auto-release escrows after time condition
    for (const [id, escrow] of this.escrowAccounts.entries()) {
      if (
        escrow.status === EscrowStatus.FUNDED &&
        escrow.releaseAt &&
        now >= escrow.releaseAt
      ) {
        const timeCondition = escrow.conditions.find(c => c.type === 'time');
        if (timeCondition) {
          timeCondition.met = true;
          timeCondition.metAt = now;
          await this.checkReleaseConditions(id);
        }
      }
    }

    // Expire old bids
    for (const [id, bid] of this.bids.entries()) {
      if (bid.status === 'pending' && now >= bid.expiresAt) {
        bid.status = 'expired';
        this.bids.set(id, bid);
      }
    }

    // Auto-resolve disputes after 7 days
    for (const [id, dispute] of this.disputes.entries()) {
      if (
        dispute.status === 'open' &&
        now.getTime() - dispute.createdAt.getTime() > 7 * 24 * 3600000
      ) {
        await this.autoResolveDispute(id);
      }
    }
  }

  /**
   * Get escrow status
   */
  async getEscrowStatus(escrowId: string): Promise<EscrowAccount | null> {
    return this.escrowAccounts.get(escrowId) || null;
  }

  /**
   * Get dispute details
   */
  async getDispute(disputeId: string): Promise<Dispute | null> {
    return this.disputes.get(disputeId) || null;
  }

  private generateId(): string {
    return crypto.randomBytes(16).toString('hex');
  }
}
