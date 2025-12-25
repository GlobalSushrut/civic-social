import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

/**
 * ReputationContextEntity defines a specific context in which reputation
 * is interpreted and calculated. Contexts can represent different cultural,
 * domain-specific, or purpose-specific environments.
 */
@Entity('reputation_context')
export class ReputationContextEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  /**
   * Unique code for the context, used in references
   */
  @Column({ unique: true })
  @Index()
  code!: string;

  /**
   * Human-readable name of the context
   */
  @Column()
  name!: string;

  /**
   * Detailed description of this context
   */
  @Column({ type: 'text', nullable: true })
  description?: string;

  /**
   * The type of context
   * Examples: 'cultural', 'domain', 'purpose', 'geographic'
   */
  @Column()
  @Index()
  contextType!: string;

  /**
   * Parent context ID for hierarchical contexts
   */
  @Column({ nullable: true })
  @Index()
  parentContextId?: string;

  /**
   * Parameters that define this context
   * Can include cultural factors, domain-specific parameters, etc.
   */
  @Column({ type: 'jsonb', default: '{}' })
  parameters!: Record<string, any>;

  /**
   * Dimension weights specific to this context
   * Maps dimension codes to weight modifiers (multipliers)
   */
  @Column({ type: 'jsonb', default: '{}' })
  dimensionWeights!: Record<string, number>;

  /**
   * Baseline adjustments for reputation scores in this context
   * Maps dimension codes to baseline values
   */
  @Column({ type: 'jsonb', default: '{}' })
  baselineAdjustments!: Record<string, number>;

  /**
   * Detection rules for automatically identifying this context
   * Can include geographic, linguistic, or behavioral indicators
   */
  @Column({ type: 'jsonb', default: '[]' })
  detectionRules!: any[];

  /**
   * Whether this context is active
   */
  @Column({ default: true })
  isActive!: boolean;

  /**
   * Tags for categorizing and filtering contexts
   */
  @Column({ type: 'simple-array', default: '' })
  tags!: string[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
