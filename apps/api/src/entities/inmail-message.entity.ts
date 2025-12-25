import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { InMailThreadEntity } from './inmail-thread.entity';
import { ProfileEntity } from './profile.entity';

export enum MessageType {
  TEXT = 'text',
  PAYMENT_REQUEST = 'payment_request',
  PAYMENT_CONFIRMATION = 'payment_confirmation',
  FILE = 'file',
}

export enum ValidatorRole {
  SURVA_GROUP = 'surva_group',
  HANSHA = 'hansha',
  STAR = 'star',
}

@Entity('inmail_message')
export class InMailMessageEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  @Index()
  threadId!: string;

  @ManyToOne(() => InMailThreadEntity)
  @JoinColumn({ name: 'threadId' })
  thread?: InMailThreadEntity;

  // Sender
  @Column({ type: 'uuid' })
  @Index()
  senderProfileId!: string;

  @ManyToOne(() => ProfileEntity)
  @JoinColumn({ name: 'senderProfileId' })
  sender?: ProfileEntity;

  @Column({
    type: 'enum',
    enum: ValidatorRole,
    nullable: true,
  })
  senderRole?: ValidatorRole;

  // Content
  @Column({
    type: 'enum',
    enum: MessageType,
    default: MessageType.TEXT,
  })
  messageType!: MessageType;

  @Column()
  messageHash!: string;

  @Column({ type: 'text', nullable: true })
  content?: string;

  @Column({ nullable: true })
  storageUrl?: string;

  // Payment Request (if applicable)
  @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
  paymentAmount?: number;

  @Column({ nullable: true })
  paymentCurrency?: string;

  @Column({ nullable: true })
  paymentReason?: string;

  // Status
  @Column({ default: false })
  isRead!: boolean;

  @Column({ type: 'timestamptz', nullable: true })
  readAt?: Date;

  // Timestamps
  @CreateDateColumn({ type: 'timestamptz' })
  @Index()
  createdAt!: Date;
}
