import { Entity, PrimaryColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

@Entity('votes')
@Index(['groupId', 'status'])
export class VoteEntity {
  @PrimaryColumn()
  id!: string;

  @Column()
  groupId!: string;

  @Column()
  creatorDid!: string;

  @Column()
  title!: string;

  @Column({ type: 'text' })
  description!: string;

  @Column({ default: 'single' })
  voteType!: string; // single, multiple, ranked

  @Column({ type: 'jsonb' })
  options!: any[]; // Array of options

  @Column({ default: 'active' })
  status!: string; // active, closed, cancelled

  @Column()
  endsAt!: Date;

  @Column({ type: 'int', default: 0 })
  totalVotes!: number;

  @Column({ type: 'int', default: 0 })
  totalWeight!: number; // Weighted votes

  @Column({ type: 'jsonb', nullable: true })
  results!: any; // Vote results

  @Column({ type: 'int', default: 30 })
  quorumPercentage!: number; // Minimum participation required

  @Column({ default: false })
  quorumMet!: boolean;

  @Column({ nullable: true })
  linkedIssueId!: string; // Optional link to issue

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
