import { Entity, PrimaryColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';

@Entity('users')
export class UserEntity {
  @PrimaryColumn()
  id!: string; // did:civic:abc123...

  @Column({ unique: true })
  publicKey!: string; // Master public key (Ed25519)

  @Column({ nullable: true })
  displayName!: string;

  @Column({ nullable: true })
  phoneHash!: string; // SHA-256 hash of phone (not plaintext)

  @Column({ nullable: true })
  emailHash!: string; // SHA-256 hash of email (not plaintext)

  @Column({ default: 'anonymous' })
  verificationLevel!: string; // anonymous, phone_verified, id_verified, org_verified, authority_verified

  @Column({ type: 'float', default: 0 })
  reputationScore!: number; // 0-100

  @Column({ default: 'new' })
  reputationLevel!: string; // new, trusted, leader, authority

  @Column({ type: 'simple-array', default: '' })
  badges!: string[]; // phone_verified, id_verified, top_volunteer, etc.

  @Column({ type: 'jsonb', nullable: true })
  credentials!: any; // Encrypted verifiable credentials

  @Column({ type: 'simple-array', default: '' })
  deviceIds!: string[]; // List of registered devices

  @Column({ type: 'int', default: 0 })
  issuesReported!: number;

  @Column({ type: 'int', default: 0 })
  issuesResolved!: number;

  @Column({ type: 'int', default: 0 })
  confirmsGiven!: number;

  @Column({ type: 'int', default: 0 })
  volunteerHours!: number;

  @Column({ default: 'en' })
  preferredLanguage!: string; // en, hi, es, fr, sw, ar, zh, etc.

  @Column({ nullable: true })
  lastSeenAt!: Date;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
