import { Entity, PrimaryColumn, Column, CreateDateColumn, Index } from 'typeorm';

@Entity('notifications')
@Index(['recipientId', 'read'])
@Index(['recipientId', 'createdAt'])
export class NotificationEntity {
  @PrimaryColumn()
  id!: string;

  @Column()
  recipientId!: string; // User DID

  @Column()
  type!: string; // issue_confirmed, issue_resolved, comment_reply, vote_result, etc.

  @Column()
  title!: string;

  @Column({ type: 'text' })
  body!: string;

  @Column({ type: 'jsonb', nullable: true })
  data!: any; // Additional data (issueId, groupId, etc.)

  @Column({ nullable: true })
  actionUrl!: string; // Deep link

  @Column({ default: false })
  read!: boolean;

  @Column({ nullable: true })
  readAt!: Date;

  @Column({ default: false })
  sent!: boolean; // Push notification sent

  @Column({ nullable: true })
  sentAt!: Date;

  @Column({ default: 'medium' })
  priority!: string; // low, medium, high, urgent

  @CreateDateColumn()
  createdAt!: Date;
}
