import { Entity, PrimaryColumn, Column, CreateDateColumn, Index } from 'typeorm';

@Entity('otps')
@Index(['identifier', 'type'])
export class OtpEntity {
  @PrimaryColumn()
  id!: string;

  @Column()
  identifier!: string; // email or phone

  @Column()
  type!: string; // email, sms

  @Column()
  code!: string; // 6-digit code (hashed)

  @Column({ type: 'int', default: 0 })
  attempts!: number;

  @Column({ default: false })
  verified!: boolean;

  @Column()
  expiresAt!: Date;

  @Column({ nullable: true })
  verifiedAt!: Date;

  @Column({ nullable: true })
  ipAddress!: string;

  @CreateDateColumn()
  createdAt!: Date;
}
