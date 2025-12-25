import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

@Entity('inmail_thread')
export class InMailThreadEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  // Participants
  @Column({ type: 'uuid', array: true })
  @Index()
  participantIds!: string[];

  // Context
  @Column({ type: 'uuid', nullable: true })
  @Index()
  eoId?: string;

  @Column({ type: 'uuid', nullable: true })
  @Index()
  listingId?: string;

  // Thread Info
  @Column({ nullable: true })
  subject?: string;

  // Status
  @Column({ default: false })
  isArchived!: boolean;

  // Timestamps
  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;

  @Column({ type: 'timestamptz', nullable: true })
  lastMessageAt?: Date;
}
