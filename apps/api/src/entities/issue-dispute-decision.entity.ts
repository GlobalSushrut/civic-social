import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';

@Entity('issue_dispute_decision')
@Index(['disputeId', 'createdAt'])
export class IssueDisputeDecisionEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  @Index()
  disputeId!: string;

  @Column({ type: 'uuid' })
  @Index()
  decidedByProfileId!: string;

  @Column({ default: 'uphold' })
  decision!: string;

  @Column({ type: 'text', nullable: true })
  note?: string;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;
}
