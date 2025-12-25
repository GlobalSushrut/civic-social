import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { ProfileEntity } from './profile.entity';

export enum ListingType {
  PRODUCT = 'product',
  SERVICE = 'service',
  RENTAL = 'rental',
  JOB = 'job',
  EVENT = 'event',
}

export enum ListingStatus {
  DRAFT = 'draft',
  ACTIVE = 'active',
  SOLD = 'sold',
  EXPIRED = 'expired',
  REMOVED = 'removed',
}

export enum PricingType {
  FIXED = 'fixed',
  AUCTION = 'auction',
  NEGOTIABLE = 'negotiable',
}

@Entity('marketplace_listing')
export class MarketplaceListingEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  // Seller
  @Column({ type: 'uuid' })
  @Index()
  profileId!: string;

  @ManyToOne(() => ProfileEntity)
  @JoinColumn({ name: 'profileId' })
  profile?: ProfileEntity;

  @Column({ type: 'uuid', nullable: true })
  @Index()
  survaCellId?: string;

  // Listing Details
  @Column()
  title!: string;

  @Column({ type: 'text' })
  description!: string;

  @Column({
    type: 'enum',
    enum: ListingType,
  })
  @Index()
  listingType!: ListingType;

  @Column()
  category!: string;

  @Column({ type: 'simple-array', nullable: true })
  tags?: string[];

  // Pricing
  @Column({
    type: 'enum',
    enum: PricingType,
  })
  pricingType!: PricingType;

  @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
  price?: number;

  @Column({ default: 'USD' })
  currency!: string;

  // Auction (if applicable)
  @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
  startingBid?: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
  currentBid?: number;

  @Column({ type: 'timestamptz', nullable: true })
  auctionEndsAt?: Date;

  // Media
  @Column({ type: 'jsonb', nullable: true })
  images?: any;

  @Column({ type: 'jsonb', nullable: true })
  videos?: any;

  // Location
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

  // Status
  @Column({
    type: 'enum',
    enum: ListingStatus,
    default: ListingStatus.DRAFT,
  })
  @Index()
  status!: ListingStatus;

  // Features
  @Column({ default: false })
  isPromoted!: boolean;

  @Column({ type: 'timestamptz', nullable: true })
  promotedUntil?: Date;

  // Stats
  @Column({ type: 'int', default: 0 })
  viewCount!: number;

  @Column({ type: 'int', default: 0 })
  favoriteCount!: number;

  // Timestamps
  @CreateDateColumn({ type: 'timestamptz' })
  @Index()
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;

  @Column({ type: 'timestamptz', nullable: true })
  expiresAt?: Date;
}
