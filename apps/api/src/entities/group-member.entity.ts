import { Entity, PrimaryColumn, Column, CreateDateColumn, Index } from 'typeorm';

@Entity('group_members')
@Index(['groupId', 'userId'], { unique: true })
@Index(['groupId', 'role'])
export class GroupMemberEntity {
  @PrimaryColumn()
  id!: string;

  @Column()
  groupId!: string;

  @Column()
  userId!: string;

  @Column({ default: 'member' })
  role!: string; // admin, moderator, member, viewer

  @Column({ type: 'simple-array', default: '' })
  permissions!: string[]; // create_issue, confirm, vote, moderate, manage_budget, etc.

  @Column({ default: 'active' })
  status!: string; // active, inactive, banned

  @Column({ nullable: true })
  invitedBy!: string; // User ID who invited

  @Column({ type: 'int', default: 0 })
  issuesReported!: number;

  @Column({ type: 'int', default: 0 })
  confirmsGiven!: number;

  @Column({ type: 'int', default: 0 })
  commentsPosted!: number;

  @Column({ type: 'int', default: 0 })
  votesGiven!: number;

  @Column({ nullable: true })
  lastActiveAt!: Date;

  @CreateDateColumn()
  joinedAt!: Date;
}
