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

export enum EventStatus {
  DRAFT = 'draft',
  PENDING_APPROVAL = 'pending_approval',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  PUBLISHED = 'published',
  CANCELED = 'canceled',
  COMPLETED = 'completed',
}

export enum EventType {
  MEETING = 'meeting',
  WORKSHOP = 'workshop',
  SOCIAL = 'social',
  CONFERENCE = 'conference',
  WEBINAR = 'webinar',
  OTHER = 'other',
}

@Entity('event')
export class EventEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  @Index()
  survaCellId!: string;

  // Creator
  @Column({ type: 'uuid' })
  @Index()
  createdBy!: string;

  @ManyToOne(() => ProfileEntity)
  @JoinColumn({ name: 'createdBy' })
  creator?: ProfileEntity;

  // Event Details
  @Column()
  title!: string;

  @Column({ type: 'text' })
  description!: string;

  @Column({
    type: 'enum',
    enum: EventType,
  })
  eventType!: EventType;

  @Column({ nullable: true })
  category?: string;

  @Column({ type: 'simple-array', nullable: true })
  tags?: string[];

  // Media
  @Column({ nullable: true })
  coverImageUrl?: string;

  @Column({ type: 'jsonb', nullable: true })
  images?: any;

  // Location
  @Column()
  locationType!: string; // physical, virtual, hybrid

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

  @Column({ nullable: true })
  virtualLink?: string;

  // Time
  @Column({ type: 'timestamptz' })
  @Index()
  startsAt!: Date;

  @Column({ type: 'timestamptz' })
  endsAt!: Date;

  @Column({ nullable: true })
  timezone?: string;

  @Column({ default: false })
  isRecurring!: boolean;

  @Column({ nullable: true })
  recurrenceRule?: string;

  // Capacity
  @Column({ type: 'int', nullable: true })
  maxAttendees?: number;

  @Column({ type: 'int', default: 0 })
  currentAttendees!: number;

  @Column({ default: false })
  waitlistEnabled!: boolean;

  // Visibility
  @Column({ default: 'public' })
  visibility!: string; // public, private, members_only

  // Registration
  @Column({ default: true })
  requiresRegistration!: boolean;

  @Column({ type: 'jsonb', nullable: true })
  registrationFields?: any;

  @Column({ type: 'timestamptz', nullable: true })
  registrationDeadline?: Date;

  // Status & Approval
  @Column({
    type: 'enum',
    enum: EventStatus,
    default: EventStatus.DRAFT,
  })
  @Index()
  status!: EventStatus;

  @Column({ type: 'uuid', nullable: true })
  approvedBy?: string;

  @ManyToOne(() => ProfileEntity)
  @JoinColumn({ name: 'approvedBy' })
  approver?: ProfileEntity;

  @Column({ type: 'timestamptz', nullable: true })
  approvedAt?: Date;

  @Column({ nullable: true })
  rejectionReason?: string;

  // Cryptographic Signature (for approved events)
  @Column({ nullable: true })
  approvalSignature?: string;

  // Timestamps
  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;

  @Column({ type: 'timestamptz', nullable: true })
  publishedAt?: Date;

  @Column({ type: 'timestamptz', nullable: true })
  canceledAt?: Date;
}
