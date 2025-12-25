import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';

@Entity('media_upload')
export class MediaUploadEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  @Index()
  profileId!: string;

  @Column()
  fileName!: string;

  @Column()
  fileType!: string;

  @Column({ type: 'bigint' })
  fileSize!: number;

  @Column()
  mimeType!: string;

  @Column()
  storageUrl!: string;

  @Column({ nullable: true })
  thumbnailUrl?: string;

  @Column()
  @Index()
  fileHash!: string;

  @Column({ nullable: true })
  relatedType?: string;

  @Column({ type: 'uuid', nullable: true })
  relatedId?: string;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;
}
