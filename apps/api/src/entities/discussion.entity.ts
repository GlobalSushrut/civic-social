import { Entity, PrimaryColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

@Entity('discussions')
@Index(['issueId', 'createdAt'])
@Index(['parentId'])
export class DiscussionEntity {
  @PrimaryColumn()
  id!: string;

  @Column()
  issueId!: string;

  @Column()
  authorDid!: string;

  @Column({ nullable: true })
  parentId!: string; // For threaded discussions

  @Column({ type: 'text' })
  content!: string;

  @Column({ nullable: true, type: 'text' })
  voiceTranscript!: string; // Voice message transcription

  @Column({ type: 'simple-array', default: '' })
  mediaKeys!: string[]; // Attachments

  @Column({ type: 'int', default: 0 })
  upvotes!: number; // Helpful votes

  @Column({ type: 'int', default: 0 })
  replyCount!: number;

  @Column({ default: false })
  isPinned!: boolean; // Moderators can pin important discussions

  @Column({ default: false })
  isResolved!: boolean; // Mark as resolved

  @Column({ default: false })
  isFlagged!: boolean; // Flagged for moderation

  @Column({ nullable: true })
  flagReason!: string;

  @Column({ default: false })
  isDeleted!: boolean;

  @Column({ nullable: true })
  deletedBy!: string; // DID of moderator who deleted

  @Column({ nullable: true })
  deletedReason!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
