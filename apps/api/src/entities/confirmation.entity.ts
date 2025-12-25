import { Entity, PrimaryColumn, Column, CreateDateColumn, Index } from 'typeorm';

@Entity('confirmations')
@Index(['issueId', 'confirmerDid'], { unique: true })
@Index(['issueId'])
export class ConfirmationEntity {
  @PrimaryColumn()
  id!: string;

  @Column()
  issueId!: string;

  @Column()
  confirmerDid!: string;

  @Column({ type: 'float', nullable: true })
  confirmerLat!: number;

  @Column({ type: 'float', nullable: true })
  confirmerLon!: number;

  @Column({ nullable: true })
  confirmerLocationBucket!: string; // 1km grid for privacy

  @Column({ type: 'bigint' })
  confirmTimestamp!: number;

  @Column()
  confirmerDeviceId!: string;

  @Column()
  signature!: string; // Ed25519 signature

  @Column({ type: 'int', default: 1 })
  weight!: number; // Based on verification level + role

  @Column({ nullable: true, type: 'text' })
  note!: string; // Optional note (e.g., "I saw this too")

  @CreateDateColumn()
  createdAt!: Date;
}
