import { Entity, PrimaryColumn, Column, CreateDateColumn, Index } from 'typeorm';

@Entity('vote_casts')
@Index(['voteId', 'voterDid'], { unique: true })
export class VoteCastEntity {
  @PrimaryColumn()
  id!: string;

  @Column()
  voteId!: string;

  @Column()
  voterDid!: string;

  @Column({ type: 'jsonb' })
  selection!: any; // Selected option(s)

  @Column({ type: 'int', default: 1 })
  weight!: number; // Voting weight based on role + verification

  @Column()
  signature!: string;

  @Column({ type: 'bigint' })
  castTimestamp!: number;

  @CreateDateColumn()
  createdAt!: Date;
}
