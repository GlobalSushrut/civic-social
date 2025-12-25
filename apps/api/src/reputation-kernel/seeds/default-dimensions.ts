import { ReputationDimensionEntity } from '../entities/reputation-dimension.entity';

/**
 * Default reputation dimensions for different domains
 */
export const defaultDimensions: Partial<ReputationDimensionEntity>[] = [
  // Admin Moderation Dimensions
  {
    code: 'admin_approval_accuracy',
    name: 'Approval Accuracy',
    description: 'Accuracy of content approval decisions',
    domain: 'moderation',
    entityType: 'admin',
    formula: 'decisionsConfirmed / decisionsTotal',
    defaultWeight: 0.35,
    minValue: 0,
    maxValue: 100,
    isActive: true,
    isCore: true,
    relevantEventTypes: ['decision_made', 'decision_confirmed', 'decision_overturned'],
    config: {
      thresholds: {
        excellent: 90,
        good: 75,
        average: 60,
        poor: 40
      }
    },
    tags: ['moderation', 'accuracy', 'core']
  },
  {
    code: 'admin_dispute_outcome',
    name: 'Dispute Outcome',
    description: 'Percentage of disputes where admin decision was upheld',
    domain: 'moderation',
    entityType: 'admin',
    formula: 'disputesUpheld / disputesTotal',
    defaultWeight: 0.25,
    minValue: 0,
    maxValue: 100,
    isActive: true,
    isCore: true,
    relevantEventTypes: ['dispute_created', 'dispute_resolved'],
    config: {
      thresholds: {
        excellent: 90,
        good: 75,
        average: 60,
        poor: 40
      }
    },
    tags: ['moderation', 'disputes', 'core']
  },
  {
    code: 'admin_response_time',
    name: 'Response Time SLA',
    description: 'How quickly admin responds to moderation needs',
    domain: 'moderation',
    entityType: 'admin',
    formula: 'custom',
    defaultWeight: 0.20,
    minValue: 0,
    maxValue: 100,
    isActive: true,
    isCore: true,
    relevantEventTypes: ['moderation_requested', 'moderation_completed'],
    config: {
      formulaType: 'response_time',
      targetResponseTime: 3600000, // 1 hour in milliseconds
      thresholds: {
        excellent: 90,
        good: 75,
        average: 60,
        poor: 40
      }
    },
    tags: ['moderation', 'responsiveness', 'core']
  },
  {
    code: 'admin_evidence_quality',
    name: 'Evidence Quality',
    description: 'Quality of evidence provided in moderation decisions',
    domain: 'moderation',
    entityType: 'admin',
    formula: 'custom',
    defaultWeight: 0.20,
    minValue: 0,
    maxValue: 100,
    isActive: true,
    isCore: true,
    relevantEventTypes: ['evidence_submitted'],
    config: {
      formulaType: 'evidence_quality',
      factors: {
        hasPhoto: 0.3,
        hasLocation: 0.2,
        hasContext: 0.3,
        mlScore: 0.2
      },
      thresholds: {
        excellent: 90,
        good: 75,
        average: 60,
        poor: 40
      }
    },
    tags: ['moderation', 'evidence', 'core']
  },

  // Group Content Health Dimensions
  {
    code: 'group_member_confirmation',
    name: 'Member Confirmation Rate',
    description: 'Percentage of content confirmed by members',
    domain: 'content_health',
    entityType: 'group',
    formula: 'postsConfirmed / postsTotal',
    defaultWeight: 0.45,
    minValue: 0,
    maxValue: 100,
    isActive: true,
    isCore: true,
    relevantEventTypes: ['post_created', 'post_confirmed'],
    config: {
      thresholds: {
        excellent: 90,
        good: 75,
        average: 60,
        poor: 40
      }
    },
    tags: ['content_health', 'confirmation', 'core']
  },
  {
    code: 'group_dispute_rate',
    name: 'Dispute Rate',
    description: 'Rate of content disputes per 1,000 posts',
    domain: 'content_health',
    entityType: 'group',
    formula: '(disputesTotal / postsTotal) * 1000',
    defaultWeight: 0.30,
    minValue: 0,
    maxValue: 100,
    isActive: true,
    isCore: true,
    relevantEventTypes: ['post_created', 'dispute_created'],
    config: {
      thresholds: {
        excellent: 5,
        good: 10,
        average: 20,
        poor: 50
      },
      inverse: true // Lower is better
    },
    tags: ['content_health', 'disputes', 'core']
  },
  {
    code: 'group_repeat_offenders',
    name: 'Repeat Offender Rate',
    description: 'Percentage of users with multiple violations',
    domain: 'content_health',
    entityType: 'group',
    formula: 'usersWithMultipleViolations / usersWithViolations',
    defaultWeight: 0.25,
    minValue: 0,
    maxValue: 100,
    isActive: true,
    isCore: true,
    relevantEventTypes: ['user_violation'],
    config: {
      thresholds: {
        excellent: 10,
        good: 20,
        average: 30,
        poor: 50
      },
      inverse: true // Lower is better
    },
    tags: ['content_health', 'violations', 'core']
  },

  // Group Governance Dimensions
  {
    code: 'group_moderator_diversity',
    name: 'Moderator Diversity',
    description: 'How well distributed moderation actions are across moderators',
    domain: 'governance',
    entityType: 'group',
    formula: 'custom',
    defaultWeight: 0.60,
    minValue: 0,
    maxValue: 100,
    isActive: true,
    isCore: true,
    relevantEventTypes: ['moderation_action'],
    config: {
      formulaType: 'diversity',
      thresholds: {
        excellent: 90,
        good: 75,
        average: 60,
        poor: 40
      }
    },
    tags: ['governance', 'diversity', 'core']
  },
  {
    code: 'group_stability',
    name: 'Group Stability',
    description: 'Stability of group based on age and membership consistency',
    domain: 'governance',
    entityType: 'group',
    formula: 'custom',
    defaultWeight: 0.40,
    minValue: 0,
    maxValue: 100,
    isActive: true,
    isCore: true,
    relevantEventTypes: ['member_joined', 'member_left', 'group_created'],
    config: {
      formulaType: 'stability',
      thresholds: {
        excellent: 90,
        good: 75,
        average: 60,
        poor: 40
      },
      factors: {
        ageWeight: 0.6,
        membershipVarianceWeight: 0.4
      }
    },
    tags: ['governance', 'stability', 'core']
  },

  // Village Governance Dimensions
  {
    code: 'village_resource_fairness',
    name: 'Resource Allocation Fairness',
    description: 'Fairness in distribution of community resources',
    domain: 'village_governance',
    entityType: 'group',
    formula: 'custom',
    defaultWeight: 0.40,
    minValue: 0,
    maxValue: 100,
    isActive: true,
    isCore: false,
    relevantEventTypes: ['resource_allocated'],
    config: {
      formulaType: 'fairness',
      thresholds: {
        excellent: 90,
        good: 75,
        average: 60,
        poor: 40
      }
    },
    tags: ['village_governance', 'resources', 'fairness']
  },
  {
    code: 'village_decision_implementation',
    name: 'Decision Implementation Rate',
    description: 'Percentage of community decisions successfully implemented',
    domain: 'village_governance',
    entityType: 'group',
    formula: 'custom',
    defaultWeight: 0.30,
    minValue: 0,
    maxValue: 100,
    isActive: true,
    isCore: false,
    relevantEventTypes: ['decision_made', 'decision_implemented'],
    config: {
      formulaType: 'implementation',
      weights: {
        rate: 0.4,
        completion: 0.4,
        timeliness: 0.2
      },
      thresholds: {
        excellent: 90,
        good: 75,
        average: 60,
        poor: 40
      }
    },
    tags: ['village_governance', 'decisions', 'implementation']
  },
  {
    code: 'village_community_participation',
    name: 'Community Participation',
    description: 'Level of community participation in governance',
    domain: 'village_governance',
    entityType: 'group',
    formula: 'custom',
    defaultWeight: 0.30,
    minValue: 0,
    maxValue: 100,
    isActive: true,
    isCore: false,
    relevantEventTypes: ['member_participated'],
    config: {
      formulaType: 'participation',
      weights: {
        rate: 0.7,
        contribution: 0.3
      },
      thresholds: {
        excellent: 80,
        good: 60,
        average: 40,
        poor: 20
      }
    },
    tags: ['village_governance', 'participation', 'engagement']
  },

  // Business Network Dimensions
  {
    code: 'business_transaction_trust',
    name: 'Transaction Trust',
    description: 'Trust level in business transactions',
    domain: 'business',
    entityType: 'group',
    formula: 'custom',
    defaultWeight: 0.35,
    minValue: 0,
    maxValue: 100,
    isActive: true,
    isCore: false,
    relevantEventTypes: ['transaction_started', 'transaction_completed', 'transaction_disputed'],
    config: {
      formulaType: 'transaction',
      minTransactionsForConfidence: 15,
      thresholds: {
        excellent: 95,
        good: 90,
        average: 80,
        poor: 70
      }
    },
    tags: ['business', 'transactions', 'trust']
  },
  {
    code: 'business_expertise_verification',
    name: 'Expertise Verification',
    description: 'Level of verified expertise in business domain',
    domain: 'business',
    entityType: 'admin',
    formula: 'custom',
    defaultWeight: 0.40,
    minValue: 0,
    maxValue: 100,
    isActive: true,
    isCore: false,
    relevantEventTypes: ['credential_claimed', 'credential_verified'],
    config: {
      formulaType: 'expertise',
      weights: {
        verification: 0.7,
        quality: 0.3
      },
      thresholds: {
        excellent: 90,
        good: 75,
        average: 60,
        poor: 40
      }
    },
    tags: ['business', 'expertise', 'verification']
  },
  {
    code: 'business_relationship_longevity',
    name: 'Relationship Longevity',
    description: 'Duration and stability of business relationships',
    domain: 'business',
    entityType: 'group',
    formula: 'custom',
    defaultWeight: 0.25,
    minValue: 0,
    maxValue: 100,
    isActive: true,
    isCore: false,
    relevantEventTypes: ['relationship_started', 'relationship_ended'],
    config: {
      thresholds: {
        excellent: 90,
        good: 75,
        average: 60,
        poor: 40
      }
    },
    tags: ['business', 'relationships', 'stability']
  },

  // NGO Impact Dimensions
  {
    code: 'ngo_resource_efficiency',
    name: 'Resource Utilization Efficiency',
    description: 'Efficiency of resource use for impact',
    domain: 'ngo',
    entityType: 'group',
    formula: 'impactScore / resourcesUsed',
    defaultWeight: 0.35,
    minValue: 0,
    maxValue: 100,
    isActive: true,
    isCore: false,
    relevantEventTypes: ['resource_used', 'impact_measured'],
    config: {
      thresholds: {
        excellent: 90,
        good: 75,
        average: 60,
        poor: 40
      }
    },
    tags: ['ngo', 'resources', 'efficiency']
  },
  {
    code: 'ngo_transparency',
    name: 'Transparency Rating',
    description: 'Completeness and accessibility of organizational information',
    domain: 'ngo',
    entityType: 'group',
    formula: 'custom',
    defaultWeight: 0.30,
    minValue: 0,
    maxValue: 100,
    isActive: true,
    isCore: false,
    relevantEventTypes: ['information_disclosed'],
    config: {
      formulaType: 'transparency',
      weights: {
        disclosure: 0.8,
        timeliness: 0.2
      },
      thresholds: {
        excellent: 95,
        good: 85,
        average: 70,
        poor: 50
      }
    },
    tags: ['ngo', 'transparency', 'accountability']
  },
  {
    code: 'ngo_beneficiary_satisfaction',
    name: 'Beneficiary Satisfaction',
    description: 'Satisfaction of those served by the organization',
    domain: 'ngo',
    entityType: 'group',
    formula: 'satisfactionScore',
    defaultWeight: 0.35,
    minValue: 0,
    maxValue: 100,
    isActive: true,
    isCore: false,
    relevantEventTypes: ['beneficiary_feedback'],
    config: {
      thresholds: {
        excellent: 90,
        good: 80,
        average: 70,
        poor: 50
      }
    },
    tags: ['ngo', 'beneficiaries', 'satisfaction']
  },

  // Knowledge Community Dimensions
  {
    code: 'knowledge_content_accuracy',
    name: 'Content Accuracy',
    description: 'Accuracy of knowledge content',
    domain: 'knowledge',
    entityType: 'group',
    formula: 'verifiedContent / totalContent',
    defaultWeight: 0.40,
    minValue: 0,
    maxValue: 100,
    isActive: true,
    isCore: false,
    relevantEventTypes: ['content_created', 'content_verified'],
    config: {
      thresholds: {
        excellent: 95,
        good: 90,
        average: 80,
        poor: 70
      }
    },
    tags: ['knowledge', 'accuracy', 'verification']
  },
  {
    code: 'knowledge_expertise_level',
    name: 'Expertise Level',
    description: 'Level of expertise in knowledge domain',
    domain: 'knowledge',
    entityType: 'admin',
    formula: 'expertiseScore',
    defaultWeight: 0.35,
    minValue: 0,
    maxValue: 100,
    isActive: true,
    isCore: false,
    relevantEventTypes: ['expertise_assessed'],
    config: {
      thresholds: {
        excellent: 90,
        good: 75,
        average: 60,
        poor: 40
      }
    },
    tags: ['knowledge', 'expertise', 'assessment']
  },
  {
    code: 'knowledge_contribution_quality',
    name: 'Contribution Quality',
    description: 'Quality of knowledge contributions',
    domain: 'knowledge',
    entityType: 'admin',
    formula: 'custom',
    defaultWeight: 0.25,
    minValue: 0,
    maxValue: 100,
    isActive: true,
    isCore: false,
    relevantEventTypes: ['contribution_made', 'contribution_rated'],
    config: {
      formulaType: 'quality',
      weights: {
        accuracy: 0.4,
        completeness: 0.3,
        relevance: 0.3
      },
      thresholds: {
        excellent: 90,
        good: 75,
        average: 60,
        poor: 40
      }
    },
    tags: ['knowledge', 'contributions', 'quality']
  }
];
