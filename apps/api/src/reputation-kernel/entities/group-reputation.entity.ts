import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

@Entity('group_reputation')
export class GroupReputationEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  @Index()
  groupId!: string;

  @Column({ type: 'float', default: 50 })
  trustScore!: number; // 0-100 scale

  @Column({ type: 'float', default: 0.1 })
  confidence!: number; // 0-1 scale

  @Column({ type: 'jsonb', default: {} })
  riskFlags!: Record<string, boolean>; // e.g., { possible_collusion: true, sudden_drop: true }

  // Content health metrics
  @Column({ type: 'float', default: 0 })
  memberConfirmationRate!: number; // % posts confirmed by members

  @Column({ type: 'float', default: 0 })
  disputeRate!: number; // disputes per 1000 posts

  @Column({ type: 'float', default: 0 })
  repeatOffenderRate!: number; // % of users with multiple violations

  // Governance metrics
  @Column({ type: 'float', default: 0 })
  moderatorDiversity!: number; // effective number of moderators (entropy)

  @Column({ type: 'float', default: 0 })
  stabilityScore!: number; // age + consistency

  // Raw data for metrics
  @Column({ type: 'int', default: 0 })
  postsTotal!: number;

  @Column({ type: 'int', default: 0 })
  postsConfirmed!: number;

  @Column({ type: 'int', default: 0 })
  disputesTotal!: number;

  @Column({ type: 'int', default: 0 })
  activeUsers!: number;

  @Column({ type: 'int', default: 0 })
  usersWithViolations!: number;

  @Column({ type: 'int', default: 0 })
  usersWithMultipleViolations!: number;

  @Column({ type: 'jsonb', default: {} })
  moderationDistribution!: Record<string, number>; // userId -> count of moderation actions

  @Column({ type: 'int', default: 0 })
  ageInDays!: number;

  @Column({ type: 'float', default: 0 })
  membershipVariance!: number; // measure of membership stability

  @Column({ type: 'varchar', default: 'B' })
  reputationBand!: string; // S, A, B, C, D

  @Column({ type: 'jsonb', default: {} })
  contentHealthScore!: {
    overall: number;
    memberConfirmation: number;
    disputeRate: number;
    repeatOffenders: number;
  };

  @Column({ type: 'jsonb', default: {} })
  governanceScore!: {
    overall: number;
    moderatorDiversity: number;
    stability: number;
  };

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @Column({ type: 'timestamp', nullable: true })
  lastCalculatedAt!: Date;
}
