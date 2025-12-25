import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

@Entity('eo')
export class EoEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true })
  hash!: string;

  @Column({ type: 'uuid' })
  @Index()
  createdBy!: string;

  @Column({ type: 'uuid', nullable: true })
  @Index()
  survaCellId?: string;

  @Column()
  title!: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ type: 'enum', enum: ['road', 'power', 'water', 'fire', 'health', 'safety', 'other'] })
  @Index()
  category!: string;

  @Column({ type: 'enum', enum: ['small', 'medium', 'dangerous'] })
  severity!: string;

  @Column({
    type: 'geography',
    spatialFeatureType: 'Point',
    srid: 4326,
    nullable: true,
  })
  @Index({ spatial: true })
  location?: string;

  @Column()
  @Index()
  locationBucket!: string;

  @Column({ nullable: true })
  address?: string;

  @Column()
  @Index()
  timeBucket!: string;

  @Column({ type: 'timestamptz', nullable: true })
  occurredAt?: Date;

  @Column({ nullable: true })
  evidenceRoot?: string;

  @Column({
    type: 'enum',
    enum: ['open', 'triaged', 'quarantined', 'escalated', 'published', 'resolved', 'disputed'],
    default: 'open',
  })
  @Index()
  status!: string;

  @Column({ nullable: true })
  auditHeadHash?: string;

  @Column({ type: 'int', default: 0 })
  confirmationCount!: number;

  @Column({ type: 'int', default: 0 })
  disputeCount!: number;

  @Column({ nullable: true })
  @Index()
  kind?: string;

  @Column({ type: 'float', nullable: true })
  distanceKm?: number;

  @Column({ nullable: true })
  statusText?: string;

  @Column({ type: 'int', default: 0 })
  confirms!: number;

  @Column({ default: 'unverified' })
  trust!: string;

  @Column({ nullable: true })
  deviceId?: string;

  @Column({ nullable: true })
  requestId?: string;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;
}
