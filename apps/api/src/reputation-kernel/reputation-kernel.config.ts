/**
 * Configuration for the Reputation Kernel
 */

export interface ReputationKernelConfig {
  // Time decay factor (lambda) for events in days
  // Higher values mean faster decay of older events
  decayFactorDays: number;
  
  // Confidence growth factor (k)
  // Higher values mean confidence grows faster with more data points
  confidenceGrowthFactor: number;
  
  // Minimum data points for full confidence
  minDecisionsForConfidence: number;
  minPostsForConfidence: number;
  
  // Admin reputation weights
  adminWeights: {
    approvalAccuracy: number;
    disputeOutcome: number;
    responseTime: number;
    evidenceQuality: number;
  };
  
  // Group reputation weights
  groupWeights: {
    contentHealth: number;
    governance: number;
  };
  
  // Content health sub-weights
  contentHealthWeights: {
    memberConfirmation: number;
    disputeRate: number;
    repeatOffenders: number;
  };
  
  // Governance sub-weights
  governanceWeights: {
    moderatorDiversity: number;
    stability: number;
  };
  
  // Reputation band thresholds
  reputationBands: {
    S: number; // Minimum score for S tier
    A: number; // Minimum score for A tier
    B: number; // Minimum score for B tier
    C: number; // Minimum score for C tier
    D: number; // Minimum score for D tier
  };
}

export const defaultConfig: ReputationKernelConfig = {
  decayFactorDays: 0.01,
  confidenceGrowthFactor: 0.05,
  minDecisionsForConfidence: 20,
  minPostsForConfidence: 50,
  
  adminWeights: {
    approvalAccuracy: 0.35,
    disputeOutcome: 0.25,
    responseTime: 0.20,
    evidenceQuality: 0.20,
  },
  
  groupWeights: {
    contentHealth: 0.65,
    governance: 0.35,
  },
  
  contentHealthWeights: {
    memberConfirmation: 0.45,
    disputeRate: 0.30,
    repeatOffenders: 0.25,
  },
  
  governanceWeights: {
    moderatorDiversity: 0.60,
    stability: 0.40,
  },
  
  reputationBands: {
    S: 90,
    A: 75,
    B: 60,
    C: 40,
    D: 0,
  },
};

// Environment-specific configurations
export const developmentConfig: Partial<ReputationKernelConfig> = {
  // Faster decay for development to see changes more quickly
  decayFactorDays: 0.05,
  // Lower thresholds for confidence to see changes more quickly
  minDecisionsForConfidence: 5,
  minPostsForConfidence: 10,
};

export const testingConfig: Partial<ReputationKernelConfig> = {
  // Even faster decay for testing
  decayFactorDays: 0.1,
  // Minimal thresholds for testing
  minDecisionsForConfidence: 3,
  minPostsForConfidence: 5,
};

export const productionConfig: Partial<ReputationKernelConfig> = {
  // Production uses default values
};

/**
 * Get configuration based on environment
 */
export function getReputationKernelConfig(env: string = process.env.NODE_ENV || 'development'): ReputationKernelConfig {
  let envConfig: Partial<ReputationKernelConfig> = {};
  
  switch (env) {
    case 'production':
      envConfig = productionConfig;
      break;
    case 'test':
      envConfig = testingConfig;
      break;
    case 'development':
    default:
      envConfig = developmentConfig;
      break;
  }
  
  return {
    ...defaultConfig,
    ...envConfig,
  };
}
