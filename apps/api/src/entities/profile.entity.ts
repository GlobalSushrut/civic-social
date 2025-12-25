import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  Index,
} from 'typeorm';

export enum VerificationLevel {
  UNVERIFIED = 'unverified',
  VOTER = 'voter',
  COUNCIL = 'council',
  AUTHORITY = 'authority',
}

@Entity('profile')
export class ProfileEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true })
  @Index()
  profileAddress!: string;

  @Column()
  rootPublicKeyCommitment!: string;

  @Column()
  recoveryCommitment!: string;

  @Column()
  jurisdictionCommitment!: string;

  @Column()
  initialProofRoot!: string;

  // Profile Information
  @Column({ nullable: true })
  displayName?: string;

  @Column({ type: 'text', nullable: true })
  bio?: string;

  @Column({ nullable: true })
  avatarUrl?: string;

  @Column({ nullable: true })
  coverImageUrl?: string;

  @Column({ nullable: true })
  @Index()
  location?: string;

  @Column({ nullable: true })
  website?: string;

  // Verification
  @Column({
    type: 'enum',
    enum: VerificationLevel,
    default: VerificationLevel.UNVERIFIED,
  })
  @Index()
  verificationLevel!: VerificationLevel;

  @Column({ type: 'timestamptz', nullable: true })
  verifiedAt?: Date;

  // Reputation
  @Column({ type: 'int', default: 0 })
  reputationScore!: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0.0 })
  trustScore!: number;

  // Privacy
  @Column({ default: true })
  isPublic!: boolean;

  // Timestamps
  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;

  @Column({ type: 'timestamptz', nullable: true })
  lastActiveAt?: Date;
}
