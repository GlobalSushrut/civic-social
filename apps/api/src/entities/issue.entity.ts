import { Entity, PrimaryColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

@Entity('issues')
@Index(['groupId', 'status'])
@Index(['groupId', 'categoryId'])
@Index(['createdAt'])
export class IssueEntity {
  @PrimaryColumn()
  id!: string; // ISSUE-2025-GRP-001234

  @Column()
  groupId!: string;

  @Column()
  categoryId!: string;

  @Column()
  reporterId!: string; // User who reported

  @Column()
  title!: string;

  @Column({ type: 'text' })
  description!: string;

  @Column({ nullable: true, type: 'text' })
  voiceTranscript!: string; // Transcribed voice message

  @Column({ default: 'reported' })
  status!: string; // reported, acknowledged, in_progress, resolved, closed, rejected

  @Column({ default: 'normal' })
  priority!: string; // low, normal, high, urgent, critical

  @Column({ type: 'float', nullable: true })
  latitude!: number;

  @Column({ type: 'float', nullable: true })
  longitude!: number;

  @Column({
    type: 'geography',
    spatialFeatureType: 'Point',
    srid: 4326,
    nullable: true,
  })
  @Index({ spatial: true })
  location?: string;

  @Column({ nullable: true })
  locationBucket!: string; // 1km grid cell (privacy)

  @Column({ type: 'simple-array', default: '' })
  mediaKeys!: string[]; // S3 keys for photos/videos

  @Column({ type: 'int', default: 0 })
  confirmCount!: number; // Community validation

  @Column({ type: 'int', default: 0 })
  voteCount!: number; // Priority voting

  @Column({ type: 'int', default: 0 })
  commentCount!: number;

  @Column({ type: 'int', default: 0 })
  viewCount!: number;

  @Column({ default: 'unverified' })
  verificationLevel!: string; // unverified, community_verified, authority_verified

  @Column({ nullable: true })
  assignedTo!: string; // User ID of assignee

  @Column({ nullable: true })
  deadline!: Date;

  @Column({ nullable: true })
  resolvedAt!: Date;

  @Column({ nullable: true })
  resolutionNote!: string;

  @Column({ type: 'simple-array', default: '' })
  tags!: string[];

  @Column({ default: false })
  isAnonymous!: boolean;

  @Column({ default: false })
  isFederated!: boolean; // Linked to other groups

  @Column({ nullable: true })
  federatedIssueId!: string;

  @Column({ default: 'public' })
  visibility!: string; // public, internal

  @Column({ nullable: true })
  reporterDid!: string; // DID of reporter

  @Column({ nullable: true })
  reporterDeviceId!: string; // Device ID

  @Column({ nullable: true })
  reporterIpAddress!: string; // IP address

  @Column({ type: 'bigint', nullable: true })
  reportTimestamp!: number; // Millisecond timestamp

  @Column({ nullable: true })
  locationSignature!: string; // Ed25519 signature of location data

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
