import { Entity, PrimaryColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

@Entity('questions')
@Index(['issueId', 'status'])
export class QuestionEntity {
  @PrimaryColumn()
  id!: string;

  @Column()
  issueId!: string;

  @Column()
  askerDid!: string;

  @Column({ type: 'text' })
  question!: string;

  @Column({ nullable: true, type: 'text' })
  voiceTranscript!: string;

  @Column({ default: 'open' })
  status!: string; // open, answered, resolved

  @Column({ nullable: true })
  answeredBy!: string; // DID of person who answered

  @Column({ nullable: true, type: 'text' })
  answer!: string;

  @Column({ nullable: true })
  answeredAt!: Date;

  @Column({ type: 'int', default: 0 })
  upvotes!: number; // How many people want this answered

  @Column({ default: false })
  isImportant!: boolean; // Marked by moderators

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
