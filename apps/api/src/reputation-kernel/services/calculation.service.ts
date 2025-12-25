import { Injectable, Logger } from '@nestjs/common';
import { DimensionService } from './dimension.service';
import { ContextService } from './context.service';
import { EntityDimensionEntity } from '../entities/entity-dimension.entity';
import { ReputationDimensionEntity } from '../entities/reputation-dimension.entity';
import { ReputationContextEntity } from '../entities/reputation-context.entity';

/**
 * Service for performing reputation calculations with dimensions and contexts
 */
@Injectable()
export class CalculationService {
  private readonly logger = new Logger(CalculationService.name);

  constructor(
    private readonly dimensionService: DimensionService,
    private readonly contextService: ContextService,
  ) {}

  /**
   * Calculate reputation for an entity in a specific context
   */
  async calculateEntityReputation(
    entityId: string,
    entityType: 'admin' | 'group' | 'user' | 'content',
    contextId?: string,
    contextParameters?: Record<string, any>,
  ): Promise<{
    trustScore: number;
    confidence: number;
    dimensions: Record<string, { value: number; confidence: number; weight: number }>;
    context: ReputationContextEntity;
  }> {
    // Get context (either specified or detected)
    let context: ReputationContextEntity;
    
    if (contextId) {
      context = await this.contextService.getContextById(contextId);
    } else if (contextParameters) {
      const detectedContext = await this.contextService.detectContext(contextParameters);
      if (detectedContext) {
        context = detectedContext;
      } else {
        // Use global context as fallback
        context = await this.contextService.getContextByCode('global');
      }
    } else {
      // Use global context as default
      context = await this.contextService.getContextByCode('global');
    }
    
    // Get context hierarchy (for inheritance)
    const contextHierarchy = await this.contextService.getContextHierarchy(context.id);
    
    // Get entity dimensions
    const entityDimensions = await this.dimensionService.getEntityDimensions(
      entityId,
      entityType,
      false // Only enabled dimensions
    );
    
    // Calculate overall reputation
    const result = this.calculateOverallReputation(entityDimensions, contextHierarchy);
    
    return {
      ...result,
      context,
    };
  }

  /**
   * Calculate overall reputation from entity dimensions and context hierarchy
   */
  private calculateOverallReputation(
    entityDimensions: EntityDimensionEntity[],
    contextHierarchy: ReputationContextEntity[],
  ): {
    trustScore: number;
    confidence: number;
    dimensions: Record<string, { value: number; confidence: number; weight: number }>;
  } {
    // Initialize result
    const dimensions: Record<string, { value: number; confidence: number; weight: number }> = {};
    let weightedSum = 0;
    let weightSum = 0;
    let minConfidence = 1.0;
    
    // Process each dimension
    for (const entityDimension of entityDimensions) {
      const dimension = entityDimension.dimension;
      
      // Get base weight from dimension
      let weight = dimension.defaultWeight;
      
      // Apply context-specific weight modifiers
      for (const context of contextHierarchy) {
        if (context.dimensionWeights[dimension.code]) {
          weight *= context.dimensionWeights[dimension.code];
        }
      }
      
      // Apply custom weight if specified
      if (entityDimension.customWeight !== null && entityDimension.customWeight !== undefined) {
        weight = entityDimension.customWeight;
      }
      
      // Get dimension value
      let value = entityDimension.value;
      
      // Apply context-specific baseline adjustments
      for (const context of contextHierarchy) {
        if (context.baselineAdjustments[dimension.code]) {
          value += context.baselineAdjustments[dimension.code];
        }
      }
      
      // Clamp value to dimension min/max
      value = Math.max(dimension.minValue, Math.min(dimension.maxValue, value));
      
      // Add to weighted sum
      weightedSum += value * weight;
      weightSum += weight;
      
      // Track minimum confidence
      minConfidence = Math.min(minConfidence, entityDimension.confidence);
      
      // Add to dimensions result
      dimensions[dimension.code] = {
        value,
        confidence: entityDimension.confidence,
        weight,
      };
    }
    
    // Calculate overall trust score
    const trustScore = weightSum > 0 ? weightedSum / weightSum : 50;
    
    // Use minimum confidence as overall confidence
    const confidence = minConfidence;
    
    return {
      trustScore,
      confidence,
      dimensions,
    };
  }

  /**
   * Calculate a specific dimension for an entity
   */
  async calculateDimension(
    entityId: string,
    entityType: 'admin' | 'group' | 'user' | 'content',
    dimensionCode: string,
    metrics: Record<string, any>,
  ): Promise<{ value: number; confidence: number }> {
    // Get dimension
    const dimension = await this.dimensionService.getDimensionByCode(dimensionCode);
    
    // Calculate value based on formula
    let value: number;
    let confidence: number;
    
    if (dimension.formula === 'custom') {
      // Custom formulas are implemented in code
      const result = await this.calculateCustomFormula(dimension, metrics);
      value = result.value;
      confidence = result.confidence;
    } else {
      // Standard formula (simple expression)
      value = await this.calculateStandardFormula(dimension.formula, metrics);
      
      // Calculate confidence based on available data
      confidence = this.calculateConfidence(dimension, metrics);
    }
    
    // Clamp value to dimension min/max
    value = Math.max(dimension.minValue, Math.min(dimension.maxValue, value));
    
    return { value, confidence };
  }

  /**
   * Calculate a standard formula (simple expression)
   */
  private async calculateStandardFormula(formula: string, metrics: Record<string, any>): Promise<number> {
    try {
      // Replace metric names with values
      let calculationFormula = formula;
      
      for (const [key, value] of Object.entries(metrics)) {
        calculationFormula = calculationFormula.replace(
          new RegExp(key, 'g'),
          typeof value === 'number' ? value.toString() : '0'
        );
      }
      
      // Evaluate formula (in a real implementation, use a safer method)
      // eslint-disable-next-line no-eval
      const result = eval(calculationFormula);
      
      return typeof result === 'number' ? result : 0;
    } catch (error) {
      this.logger.error(`Error calculating formula ${formula}: ${error.message}`);
      return 0;
    }
  }

  /**
   * Calculate a custom formula
   */
  private async calculateCustomFormula(
    dimension: ReputationDimensionEntity,
    metrics: Record<string, any>
  ): Promise<{ value: number; confidence: number }> {
    // Check if dimension has a formula type in config
    const formulaType = dimension.config?.formulaType;
    
    if (formulaType) {
      // Use formula type from config
      switch (formulaType) {
        case 'response_time':
          return this.calculateResponseTimeScore(metrics, dimension.config);
          
        case 'evidence_quality':
          return this.calculateEvidenceQualityScore(metrics, dimension.config);
          
        case 'diversity':
          return this.calculateDiversityScore(metrics, dimension.config);
          
        case 'stability':
          return this.calculateStabilityScore(metrics, dimension.config);
          
        case 'fairness':
          return this.calculateFairnessScore(metrics, dimension.config);
          
        case 'implementation':
          return this.calculateImplementationScore(metrics, dimension.config);
          
        case 'participation':
          return this.calculateParticipationScore(metrics, dimension.config);
          
        case 'expertise':
          return this.calculateExpertiseScore(metrics, dimension.config);
          
        case 'transaction':
          return this.calculateTransactionScore(metrics, dimension.config);
          
        case 'transparency':
          return this.calculateTransparencyScore(metrics, dimension.config);
          
        case 'quality':
          return this.calculateQualityScore(metrics, dimension.config);
      }
    }
    
    // Fall back to dimension code for backward compatibility
    switch (dimension.code) {
      case 'admin_response_time':
        return this.calculateResponseTimeScore(metrics, dimension.config);
        
      case 'admin_evidence_quality':
        return this.calculateEvidenceQualityScore(metrics, dimension.config);
        
      case 'group_moderator_diversity':
        return this.calculateDiversityScore(metrics, dimension.config);
        
      case 'group_stability':
        return this.calculateStabilityScore(metrics, dimension.config);
        
      default:
        this.logger.warn(`No custom formula implementation for ${dimension.code}`);
        return { value: 50, confidence: 0.1 };
    }
  }

  /**
   * Calculate response time score
   */
  private calculateResponseTimeScore(
    metrics: Record<string, any>,
    config: any
  ): Promise<{ value: number; confidence: number }> {
    const { medianResponseTimeMs } = metrics;
    const targetResponseTime = config?.targetResponseTime || 3600000; // 1 hour default
    
    if (!medianResponseTimeMs || medianResponseTimeMs <= 0) {
      return Promise.resolve({ value: 50, confidence: 0.1 });
    }
    
    // Calculate score (100 if response time is 0, 0 if it's 2x target or more)
    const ratio = medianResponseTimeMs / targetResponseTime;
    const score = Math.max(0, 100 * (1 - ratio / 2));
    
    // Calculate confidence based on number of responses
    const responsesCount = metrics.responsesCount || 0;
    const confidence = Math.min(1.0, responsesCount / 20);
    
    return Promise.resolve({ value: score, confidence });
  }

  /**
   * Calculate evidence quality score
   */
  private calculateEvidenceQualityScore(
    metrics: Record<string, any>,
    config: any
  ): Promise<{ value: number; confidence: number }> {
    const { hasPhotoRate, hasLocationRate, hasContextRate, mlScore } = metrics;
    const factors = config?.factors || {
      hasPhoto: 0.3,
      hasLocation: 0.2,
      hasContext: 0.3,
      mlScore: 0.2
    };
    
    // Calculate weighted score
    let score = 0;
    score += (hasPhotoRate || 0) * 100 * factors.hasPhoto;
    score += (hasLocationRate || 0) * 100 * factors.hasLocation;
    score += (hasContextRate || 0) * 100 * factors.hasContext;
    score += (mlScore || 0) * 100 * factors.mlScore;
    
    // Calculate confidence based on number of evidence submissions
    const evidenceCount = metrics.evidenceCount || 0;
    const confidence = Math.min(1.0, evidenceCount / 20);
    
    return Promise.resolve({ value: score, confidence });
  }

  /**
   * Calculate diversity score (for moderators or any distribution)
   */
  private calculateDiversityScore(
    metrics: Record<string, any>,
    config: any
  ): Promise<{ value: number; confidence: number }> {
    const { distribution, moderationDistribution } = metrics;
    
    // Use distribution if provided, otherwise fall back to moderationDistribution
    const dataDistribution = distribution || moderationDistribution;
    
    if (!dataDistribution || Object.keys(dataDistribution).length === 0) {
      return Promise.resolve({ value: 50, confidence: 0.1 });
    }
    
    // Calculate Gini coefficient (measure of inequality)
    const values = Object.values(dataDistribution) as number[];
    const giniCoefficient = this.calculateGiniCoefficient(values);
    
    // Convert to diversity score (1 - gini) * 100
    const score = (1 - giniCoefficient) * 100;
    
    // Calculate confidence based on number of actions
    const totalActions = values.reduce((sum, val) => sum + val, 0);
    const minActionsForConfidence = config?.minActionsForConfidence || 50;
    const confidence = Math.min(1.0, totalActions / minActionsForConfidence);
    
    return Promise.resolve({ value: score, confidence });
  }

  /**
   * Calculate stability score
   */
  private calculateStabilityScore(
    metrics: Record<string, any>,
    config: any
  ): Promise<{ value: number; confidence: number }> {
    const { ageInDays, membershipVariance } = metrics;
    const factors = config?.factors || {
      ageWeight: 0.6,
      membershipVarianceWeight: 0.4
    };
    
    if (!ageInDays) {
      return Promise.resolve({ value: 50, confidence: 0.1 });
    }
    
    // Age score (caps at 365 days = 1 year)
    const ageScore = Math.min(100, (ageInDays / 365) * 100);
    
    // Membership variance score (lower is better)
    const varianceScore = membershipVariance !== undefined
      ? Math.max(0, 100 - membershipVariance * 100)
      : 50;
    
    // Calculate weighted score
    const score = 
      ageScore * factors.ageWeight +
      varianceScore * factors.membershipVarianceWeight;
    
    // Confidence based on age
    const confidence = Math.min(1.0, ageInDays / 90);
    
    return Promise.resolve({ value: score, confidence });
  }

  /**
   * Calculate confidence based on available data
   */
  private calculateConfidence(dimension: ReputationDimensionEntity, metrics: Record<string, any>): number {
    // Default implementation - can be customized per dimension
    switch (dimension.entityType) {
      case 'admin':
        const decisionsTotal = metrics.decisionsTotal || 0;
        return Math.min(1.0, decisionsTotal / 20);
        
      case 'group':
        const postsTotal = metrics.postsTotal || 0;
        return Math.min(1.0, postsTotal / 50);
        
      default:
        return 0.5;
    }
  }

  /**
   * Calculate Gini coefficient (measure of inequality)
   * Used for diversity calculations
   */
  private calculateGiniCoefficient(values: number[]): number {
    if (values.length === 0) return 0;
    if (values.length === 1) return 0;
    
    // Sort values
    values.sort((a, b) => a - b);
    
    // Calculate Gini coefficient
    let sumNumerator = 0;
    const n = values.length;
    
    for (let i = 0; i < n; i++) {
      sumNumerator += values[i] * (i + 1);
    }
    
    const sumValues = values.reduce((sum, val) => sum + val, 0);
    if (sumValues === 0) return 0;
    
    return (2 * sumNumerator) / (n * sumValues) - (n + 1) / n;
  }
  
  /**
   * Calculate fairness score (for resource allocation, etc.)
   */
  private calculateFairnessScore(
    metrics: Record<string, any>,
    config: any
  ): Promise<{ value: number; confidence: number }> {
    const { distribution, giniCoefficient, fairnessScore } = metrics;
    
    // If fairness score is directly provided, use it
    if (typeof fairnessScore === 'number') {
      const confidence = metrics.confidence || 0.5;
      return Promise.resolve({ value: fairnessScore, confidence });
    }
    
    // If Gini coefficient is provided, calculate fairness from it
    if (typeof giniCoefficient === 'number') {
      const score = (1 - giniCoefficient) * 100;
      const confidence = metrics.confidence || 0.5;
      return Promise.resolve({ value: score, confidence });
    }
    
    // If distribution is provided, calculate Gini coefficient
    if (distribution && Object.keys(distribution).length > 0) {
      const values = Object.values(distribution) as number[];
      const gini = this.calculateGiniCoefficient(values);
      const score = (1 - gini) * 100;
      
      // Calculate confidence based on number of data points
      const totalItems = values.reduce((sum, val) => sum + val, 0);
      const minItemsForConfidence = config?.minItemsForConfidence || 20;
      const confidence = Math.min(1.0, totalItems / minItemsForConfidence);
      
      return Promise.resolve({ value: score, confidence });
    }
    
    // Default fallback
    return Promise.resolve({ value: 50, confidence: 0.1 });
  }
  
  /**
   * Calculate implementation score (for decision implementation, etc.)
   */
  private calculateImplementationScore(
    metrics: Record<string, any>,
    config: any
  ): Promise<{ value: number; confidence: number }> {
    const {
      implementationRate,
      completionPercentage,
      timelinessScore,
      implementationScore,
      totalItems,
      implementedItems,
    } = metrics;
    
    // If implementation score is directly provided, use it
    if (typeof implementationScore === 'number') {
      const confidence = metrics.confidence || 0.5;
      return Promise.resolve({ value: implementationScore, confidence });
    }
    
    // Calculate implementation rate if not provided
    let calcImplementationRate = implementationRate;
    if (calcImplementationRate === undefined && totalItems > 0) {
      calcImplementationRate = implementedItems / totalItems;
    }
    
    // If we have implementation rate and completion percentage, calculate score
    if (typeof calcImplementationRate === 'number' && typeof completionPercentage === 'number') {
      // Default weights
      const rateWeight = config?.weights?.rate || 0.4;
      const completionWeight = config?.weights?.completion || 0.4;
      const timelinessWeight = config?.weights?.timeliness || 0.2;
      
      // Calculate score
      let score = (calcImplementationRate * rateWeight * 100) + 
                 (completionPercentage * completionWeight);
      
      // Add timeliness if available
      if (typeof timelinessScore === 'number') {
        score += timelinessScore * timelinessWeight;
      }
      
      // Calculate confidence based on number of items
      const minItemsForConfidence = config?.minItemsForConfidence || 10;
      const confidence = Math.min(1.0, (totalItems || 0) / minItemsForConfidence);
      
      return Promise.resolve({ value: score, confidence });
    }
    
    // Default fallback
    return Promise.resolve({ value: 50, confidence: 0.1 });
  }
  
  /**
   * Calculate participation score
   */
  private calculateParticipationScore(
    metrics: Record<string, any>,
    config: any
  ): Promise<{ value: number; confidence: number }> {
    const {
      participationRate,
      participationScore,
      participatingMembers,
      totalMembers,
      contributionLevel,
    } = metrics;
    
    // If participation score is directly provided, use it
    if (typeof participationScore === 'number') {
      const confidence = metrics.confidence || 0.5;
      return Promise.resolve({ value: participationScore, confidence });
    }
    
    // Calculate participation rate if not provided
    let calcParticipationRate = participationRate;
    if (calcParticipationRate === undefined && totalMembers > 0) {
      calcParticipationRate = participatingMembers / totalMembers;
    }
    
    // If we have participation rate, calculate score
    if (typeof calcParticipationRate === 'number') {
      // Default weights
      const rateWeight = config?.weights?.rate || 0.7;
      const contributionWeight = config?.weights?.contribution || 0.3;
      
      // Calculate score
      let score = calcParticipationRate * rateWeight * 100;
      
      // Add contribution level if available
      if (typeof contributionLevel === 'number') {
        score += contributionLevel * contributionWeight;
      }
      
      // Calculate confidence based on member count
      const minMembersForConfidence = config?.minMembersForConfidence || 20;
      const confidence = Math.min(1.0, (totalMembers || 0) / minMembersForConfidence);
      
      return Promise.resolve({ value: score, confidence });
    }
    
    // Default fallback
    return Promise.resolve({ value: 50, confidence: 0.1 });
  }
  
  /**
   * Calculate expertise score
   */
  private calculateExpertiseScore(
    metrics: Record<string, any>,
    config: any
  ): Promise<{ value: number; confidence: number }> {
    const {
      expertiseScore,
      verifiedCredentials,
      claimedCredentials,
      qualityScore,
      contributionCount,
    } = metrics;
    
    // If expertise score is directly provided, use it
    if (typeof expertiseScore === 'number') {
      const confidence = metrics.confidence || 0.5;
      return Promise.resolve({ value: expertiseScore, confidence });
    }
    
    // Calculate verification rate if credentials are provided
    if (typeof verifiedCredentials === 'number' && typeof claimedCredentials === 'number' && claimedCredentials > 0) {
      const verificationRate = verifiedCredentials / claimedCredentials;
      
      // Default weights
      const verificationWeight = config?.weights?.verification || 0.7;
      const qualityWeight = config?.weights?.quality || 0.3;
      
      // Calculate score
      let score = verificationRate * verificationWeight * 100;
      
      // Add quality score if available
      if (typeof qualityScore === 'number') {
        score += qualityScore * qualityWeight;
      }
      
      // Calculate confidence based on credential count
      const minCredentialsForConfidence = config?.minCredentialsForConfidence || 5;
      const confidence = Math.min(1.0, claimedCredentials / minCredentialsForConfidence);
      
      return Promise.resolve({ value: score, confidence });
    }
    
    // If we only have quality score and contribution count
    if (typeof qualityScore === 'number' && typeof contributionCount === 'number') {
      // Calculate confidence based on contribution count
      const minContributionsForConfidence = config?.minContributionsForConfidence || 10;
      const confidence = Math.min(1.0, contributionCount / minContributionsForConfidence);
      
      return Promise.resolve({ value: qualityScore, confidence });
    }
    
    // Default fallback
    return Promise.resolve({ value: 50, confidence: 0.1 });
  }
  
  /**
   * Calculate transaction score
   */
  private calculateTransactionScore(
    metrics: Record<string, any>,
    config: any
  ): Promise<{ value: number; confidence: number }> {
    const {
      transactionScore,
      successfulTransactions,
      totalTransactions,
      disputeRate,
    } = metrics;
    
    // If transaction score is directly provided, use it
    if (typeof transactionScore === 'number') {
      const confidence = metrics.confidence || 0.5;
      return Promise.resolve({ value: transactionScore, confidence });
    }
    
    // Calculate success rate if transaction counts are provided
    if (typeof successfulTransactions === 'number' && typeof totalTransactions === 'number' && totalTransactions > 0) {
      const successRate = successfulTransactions / totalTransactions;
      
      // Calculate score
      let score = successRate * 100;
      
      // Adjust for dispute rate if available
      if (typeof disputeRate === 'number') {
        // Penalize for high dispute rates (max penalty of 20%)
        const disputePenalty = Math.min(20, disputeRate * 100);
        score = Math.max(0, score - disputePenalty);
      }
      
      // Calculate confidence based on transaction count
      const minTransactionsForConfidence = config?.minTransactionsForConfidence || 10;
      const confidence = Math.min(1.0, totalTransactions / minTransactionsForConfidence);
      
      return Promise.resolve({ value: score, confidence });
    }
    
    // Default fallback
    return Promise.resolve({ value: 50, confidence: 0.1 });
  }
  
  /**
   * Calculate transparency score
   */
  private calculateTransparencyScore(
    metrics: Record<string, any>,
    config: any
  ): Promise<{ value: number; confidence: number }> {
    const {
      transparencyScore,
      disclosedInformation,
      totalInformation,
      timelinessScore,
    } = metrics;
    
    // If transparency score is directly provided, use it
    if (typeof transparencyScore === 'number') {
      const confidence = metrics.confidence || 0.5;
      return Promise.resolve({ value: transparencyScore, confidence });
    }
    
    // Calculate disclosure rate if information counts are provided
    if (typeof disclosedInformation === 'number' && typeof totalInformation === 'number' && totalInformation > 0) {
      const disclosureRate = disclosedInformation / totalInformation;
      
      // Default weights
      const disclosureWeight = config?.weights?.disclosure || 0.8;
      const timelinessWeight = config?.weights?.timeliness || 0.2;
      
      // Calculate score
      let score = disclosureRate * disclosureWeight * 100;
      
      // Add timeliness if available
      if (typeof timelinessScore === 'number') {
        score += timelinessScore * timelinessWeight;
      }
      
      // Calculate confidence based on information count
      const minInformationForConfidence = config?.minInformationForConfidence || 10;
      const confidence = Math.min(1.0, totalInformation / minInformationForConfidence);
      
      return Promise.resolve({ value: score, confidence });
    }
    
    // Default fallback
    return Promise.resolve({ value: 50, confidence: 0.1 });
  }
  
  /**
   * Calculate quality score
   */
  private calculateQualityScore(
    metrics: Record<string, any>,
    config: any
  ): Promise<{ value: number; confidence: number }> {
    const {
      qualityScore,
      accuracyScore,
      completenessScore,
      relevanceScore,
      itemCount,
    } = metrics;
    
    // If quality score is directly provided, use it
    if (typeof qualityScore === 'number') {
      const confidence = metrics.confidence || 0.5;
      return Promise.resolve({ value: qualityScore, confidence });
    }
    
    // Calculate from component scores if available
    const hasComponents = typeof accuracyScore === 'number' || 
                         typeof completenessScore === 'number' || 
                         typeof relevanceScore === 'number';
    
    if (hasComponents) {
      // Default weights
      const accuracyWeight = config?.weights?.accuracy || 0.4;
      const completenessWeight = config?.weights?.completeness || 0.3;
      const relevanceWeight = config?.weights?.relevance || 0.3;
      
      // Calculate score
      let score = 0;
      let weightSum = 0;
      
      if (typeof accuracyScore === 'number') {
        score += accuracyScore * accuracyWeight;
        weightSum += accuracyWeight;
      }
      
      if (typeof completenessScore === 'number') {
        score += completenessScore * completenessWeight;
        weightSum += completenessWeight;
      }
      
      if (typeof relevanceScore === 'number') {
        score += relevanceScore * relevanceWeight;
        weightSum += relevanceWeight;
      }
      
      // Normalize by weight sum
      if (weightSum > 0) {
        score = score / weightSum;
      }
      
      // Calculate confidence based on item count
      const minItemsForConfidence = config?.minItemsForConfidence || 10;
      const confidence = Math.min(1.0, (itemCount || 0) / minItemsForConfidence);
      
      return Promise.resolve({ value: score, confidence });
    }
    
    // Default fallback
    return Promise.resolve({ value: 50, confidence: 0.1 });
  }
}
