import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

/**
 * ReputationDimensionEntity defines a specific aspect of reputation that can be measured
 * and calculated. Dimensions can be domain-specific and allow for customizable
 * reputation calculations based on community needs.
 */
@Entity('reputation_dimension')
export class ReputationDimensionEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  /**
   * Unique code for the dimension, used in calculations and references
   */
  @Column({ unique: true })
  @Index()
  code!: string;

  /**
   * Human-readable name of the dimension
   */
  @Column()
  name!: string;

  /**
   * Detailed description of what this dimension measures
   */
  @Column({ type: 'text', nullable: true })
  description?: string;

  /**
   * The domain this dimension is primarily associated with
   * Examples: 'moderation', 'governance', 'business', 'knowledge', 'impact'
   */
  @Column()
  @Index()
  domain!: string;

  /**
   * The entity type this dimension applies to
   */
  @Column()
  @Index()
  entityType!: 'admin' | 'group' | 'user' | 'content';

  /**
   * The formula used to calculate this dimension
   * This can be a reference to a calculation method or a formula string
   */
  @Column({ nullable: true })
  formula?: string;

  /**
   * Default weight for this dimension in overall reputation calculation
   */
  @Column({ type: 'float', default: 1.0 })
  defaultWeight!: number;

  /**
   * Minimum value for this dimension
   */
  @Column({ type: 'float', default: 0 })
  minValue!: number;

  /**
   * Maximum value for this dimension
   */
  @Column({ type: 'float', default: 100 })
  maxValue!: number;

  /**
   * Whether this dimension is active
   */
  @Column({ default: true })
  isActive!: boolean;

  /**
   * Whether this is a core dimension that cannot be removed
   */
  @Column({ default: false })
  isCore!: boolean;

  /**
   * Event types that affect this dimension
   * Stored as a JSON array of event type strings
   */
  @Column({ type: 'jsonb', default: '[]' })
  relevantEventTypes!: string[];

  /**
   * Additional configuration for this dimension
   * Can include parameters for calculation, display options, etc.
   */
  @Column({ type: 'jsonb', default: '{}' })
  config!: Record<string, any>;

  /**
   * Tags for categorizing and filtering dimensions
   */
  @Column({ type: 'simple-array', default: '' })
  tags!: string[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
