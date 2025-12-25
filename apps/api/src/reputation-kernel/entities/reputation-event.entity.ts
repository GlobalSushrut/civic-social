import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index } from 'typeorm';

@Entity('reputation_events')
export class ReputationEventEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  @Index()
  entityId!: string; // userId or groupId

  @Column()
  @Index()
  entityType!: 'admin' | 'group';

  @Column()
  @Index()
  eventType!: string; // e.g., 'decision_confirmed', 'dispute_upheld', 'post_confirmed'

  @Column({ type: 'jsonb', default: {} })
  eventData!: Record<string, any>;

  @Column({ type: 'float', default: 1.0 })
  weight!: number; // For time decay

  @Column({ type: 'float', nullable: true })
  scoreImpact!: number; // How much this event affected the score

  @CreateDateColumn()
  @Index()
  timestamp!: Date;
}
