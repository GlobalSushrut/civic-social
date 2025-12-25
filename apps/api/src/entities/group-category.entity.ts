import { Entity, PrimaryColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

@Entity('group_categories')
@Index(['groupId'])
export class GroupCategoryEntity {
  @PrimaryColumn()
  id!: string;

  @Column()
  groupId!: string;

  @Column()
  name!: string; // Water, Roads, Facilities, Maintenance, etc. (group-specific)

  @Column({ type: 'text', nullable: true })
  description!: string;

  @Column({ nullable: true })
  icon!: string; // Emoji or icon name

  @Column({ nullable: true })
  color!: string; // Hex color for UI

  @Column({ type: 'int', default: 0 })
  displayOrder!: number; // For sorting in UI

  @Column({ type: 'int', default: 0 })
  issueCount!: number;

  @Column({ default: true })
  isActive!: boolean;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
