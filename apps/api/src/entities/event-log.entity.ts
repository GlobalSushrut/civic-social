import { Entity, PrimaryColumn, Column, CreateDateColumn, Index } from 'typeorm';

@Entity('event_log')
@Index(['createdAt'])
export class EventLogEntity {
  @PrimaryColumn()
  id!: string;

  @Column()
  kind!: string; // 'eo_create' | 'eo_confirm' | 'eo_escalate' | etc

  @Column({ type: 'text' })
  payload!: string; // JSON

  @Column({ nullable: true })
  actor!: string; // deviceId

  @Column({ nullable: true })
  prevEventHash!: string;

  @Column()
  eventHash!: string;

  @CreateDateColumn()
  createdAt!: Date;
}
