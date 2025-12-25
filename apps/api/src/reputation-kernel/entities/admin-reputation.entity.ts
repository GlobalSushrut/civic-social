import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

@Entity('admin_reputation')
export class AdminReputationEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  @Index()
  userId!: string;

  @Column({ type: 'float', default: 50 })
  trustScore!: number; // 0-100 scale

  @Column({ type: 'float', default: 0.1 })
  confidence!: number; // 0-1 scale

  @Column({ type: 'jsonb', default: {} })
  riskFlags!: Record<string, boolean>; // e.g., { possible_collusion: true, sudden_drop: true }

  // Metrics
  @Column({ type: 'float', default: 0 })
  approvalAccuracy!: number; // % of decisions later confirmed

  @Column({ type: 'float', default: 0 })
  disputeOutcomeScore!: number; // % of disputes upheld

  @Column({ type: 'float', default: 0 })
  responseTimeSLA!: number; // response time score

  @Column({ type: 'float', default: 0 })
  evidenceQualityScore!: number; // evidence quality score

  @Column({ type: 'float', default: 0 })
  abusePenalty!: number; // penalty for abuse patterns

  // Raw data for metrics
  @Column({ type: 'int', default: 0 })
  decisionsTotal!: number;

  @Column({ type: 'int', default: 0 })
  decisionsConfirmed!: number;

  @Column({ type: 'int', default: 0 })
  decisionsOverturned!: number;

  @Column({ type: 'int', default: 0 })
  disputesTotal!: number;

  @Column({ type: 'int', default: 0 })
  disputesUpheld!: number;

  @Column({ type: 'int', default: 0 })
  disputesOverturned!: number;

  @Column({ type: 'float', default: 0 })
  medianResponseTimeMs!: number;

  @Column({ type: 'jsonb', default: {} })
  evidenceMetrics!: {
    hasPhotoRate: number;
    hasLocationRate: number;
    hasContextRate: number;
    mlScore: number;
  };

  @Column({ type: 'jsonb', default: [] })
  abuseFlags!: {
    type: string;
    severity: number;
    timestamp: Date;
    details: string;
  }[];

  @Column({ type: 'varchar', default: 'B' })
  reputationBand!: string; // S, A, B, C, D

  @Column({ type: 'jsonb', default: {} })
  domainSpecificScores!: Record<string, number>; // e.g., { politics: 85, health: 70 }

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @Column({ type: 'timestamp', nullable: true })
  lastCalculatedAt!: Date;
}
