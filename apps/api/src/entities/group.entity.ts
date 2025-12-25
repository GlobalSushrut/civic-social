import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

@Entity('surva_cell')
export class GroupEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  name!: string;

  @Column({ unique: true })
  @Index()
  slug!: string;

  @Column({ nullable: true })
  @Index()
  type?: string;

  @Column({ default: 'public' })
  @Index()
  privacy!: string;

  @Column({ default: 'open' })
  membershipType!: string;

  @Column({ type: 'uuid', nullable: true })
  @Index()
  creatorId?: string;

  @Column({ default: true })
  @Index()
  isActive!: boolean;

  @Column({ default: true })
  @Index()
  showInNearbyFeed!: boolean;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column()
  @Index()
  jurisdiction!: string;

  @Column({
    type: 'geography',
    spatialFeatureType: 'Point',
    srid: 4326,
    nullable: true,
  })
  @Index({ spatial: true })
  location?: string;

  @Column({ nullable: true })
  address?: string;

  @Column({
    type: 'enum',
    enum: ['community', 'star_business'],
    default: 'community',
  })
  @Index()
  tier!: string;

  @Column({
    type: 'enum',
    enum: ['company', 'rental_space', 'business_association', 'service_provider', 'educational', 'other'],
    nullable: true,
  })
  businessType?: string;

  @Column({ nullable: true })
  domain?: string;

  @Column({
    type: 'enum',
    enum: ['open_source', 'zk_private'],
    default: 'open_source',
  })
  dataPrivacyLevel!: string;

  @Column({ default: true })
  isPublic!: boolean;

  @Column({ default: false })
  requiresApproval!: boolean;

  @Column({ nullable: true })
  logoUrl?: string;

  @Column({ nullable: true })
  coverImageUrl?: string;

  @Column({ type: 'jsonb', nullable: true })
  themeColors?: any;

  @Column({ type: 'jsonb', nullable: true })
  settings?: any;

  @Column({ type: 'uuid', nullable: true })
  subscriptionId?: string;

  @Column({
    type: 'enum',
    enum: ['trial', 'active', 'past_due', 'canceled', 'suspended'],
    nullable: true,
  })
  subscriptionStatus?: string;

  @Column({ type: 'timestamptz', nullable: true })
  subscriptionStartedAt?: Date;

  @Column({ type: 'timestamptz', nullable: true })
  subscriptionEndsAt?: Date;

  @Column({ type: 'int', default: 0 })
  memberCount!: number;

  @Column({ type: 'int', default: 0 })
  postCount!: number;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;
}
