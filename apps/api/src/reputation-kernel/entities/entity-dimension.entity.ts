import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, Index, ManyToOne, JoinColumn } from 'typeorm';
import { ReputationDimensionEntity } from './reputation-dimension.entity';

/**
 * EntityDimensionEntity represents the relationship between an entity 
 * (admin, group, etc.) and a reputation dimension, including custom weights
 * and configuration for that specific entity.
 */
@Entity('entity_dimension')
@Index(['entityId', 'entityType', 'dimensionId'], { unique: true })
export class EntityDimensionEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  /**
   * The ID of the entity (admin, group, etc.)
   */
  @Column()
  @Index()
  entityId!: string;

  /**
   * The type of entity
   */
  @Column()
  @Index()
  entityType!: 'admin' | 'group' | 'user' | 'content';

  /**
   * The ID of the reputation dimension
   */
  @Column()
  @Index()
  dimensionId!: string;

  /**
   * Relationship to the dimension entity
   */
  @ManyToOne(() => ReputationDimensionEntity)
  @JoinColumn({ name: 'dimensionId' })
  dimension!: ReputationDimensionEntity;

  /**
   * Custom weight for this dimension for this specific entity
   * Overrides the default weight from the dimension
   */
  @Column({ type: 'float', nullable: true })
  customWeight?: number;

  /**
   * Current value of this dimension for this entity
   */
  @Column({ type: 'float', default: 0 })
  value!: number;

  /**
   * Confidence in the value (0-1)
   */
  @Column({ type: 'float', default: 0.1 })
  confidence!: number;

  /**
   * Whether this dimension is enabled for this entity
   */
  @Column({ default: true })
  isEnabled!: boolean;

  /**
   * Custom configuration for this dimension for this entity
   */
  @Column({ type: 'jsonb', default: '{}' })
  customConfig!: Record<string, any>;

  /**
   * Last time this dimension was calculated for this entity
   */
  @Column({ nullable: true })
  lastCalculatedAt?: Date;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
