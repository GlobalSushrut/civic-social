import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

@Entity('user_location')
export class UserLocationEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  @Index({ unique: true })
  profileId!: string;

  @Column({
    type: 'geography',
    spatialFeatureType: 'Point',
    srid: 4326,
    nullable: false,
  })
  @Index({ spatial: true })
  location!: string;

  @Column({ type: 'float', nullable: true })
  accuracyMeters?: number;

  @Column({ type: 'float', nullable: true })
  altitudeMeters?: number;

  @Column({ type: 'float', nullable: true })
  headingDegrees?: number;

  @Column({ type: 'float', nullable: true })
  speedMps?: number;

  @Column({ nullable: true })
  source?: string;

  @Column({ nullable: true })
  deviceId?: string;

  @Column({ type: 'timestamptz', nullable: true })
  recordedAt?: Date;

  @Column({ default: 'precise' })
  @Index()
  privacyLevel!: string;

  @Column({ type: 'timestamptz', nullable: true })
  @Index()
  expiresAt?: Date;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;
}
