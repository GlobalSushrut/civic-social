import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';

@Entity('issue_dispute_evidence')
@Index(['disputeId', 'createdAt'])
export class IssueDisputeEvidenceEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  @Index()
  disputeId!: string;

  @Column({ type: 'uuid' })
  @Index()
  submittedByProfileId!: string;

  @Column({ default: 'link' })
  kind!: string;

  @Column({ type: 'text' })
  uri!: string;

  @Column({ nullable: true })
  sha256?: string;

  @Column({ type: 'jsonb', default: {} })
  metadata!: any;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;
}
