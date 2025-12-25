import { Entity, PrimaryColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('checkpoints')
export class CheckpointEntity {
  @PrimaryColumn()
  id!: string;

  @Column()
  merkleRoot!: string;

  @Column({ type: 'int' })
  startEventIndex!: number;

  @Column({ type: 'int' })
  endEventIndex!: number;

  @CreateDateColumn()
  createdAt!: Date;
}
