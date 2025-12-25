import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

@Entity('issue_dispute')
@Index(['issueId', 'status'])
export class IssueDisputeEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  @Index()
  issueId!: string;

  @Column({ type: 'uuid' })
  @Index()
  openedByProfileId!: string;

  @Column({ type: 'text' })
  reason!: string;

  @Column({ default: 'open' })
  @Index()
  status!: string;

  @Column({ nullable: true })
  assignedToProfileId?: string;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;
}
