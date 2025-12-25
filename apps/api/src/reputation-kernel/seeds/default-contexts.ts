import { ReputationContextEntity } from '../entities/reputation-context.entity';

/**
 * Default reputation contexts for different domains
 */
export const defaultContexts: Partial<ReputationContextEntity>[] = [
  // Base contexts
  {
    code: 'global',
    name: 'Global Default',
    description: 'Default global context for reputation interpretation',
    contextType: 'base',
    parameters: {},
    dimensionWeights: {},
    baselineAdjustments: {},
    detectionRules: [],
    isActive: true,
    tags: ['base', 'global']
  },

  // Domain contexts
  {
    code: 'moderation',
    name: 'Content Moderation',
    description: 'Context for content moderation activities',
    contextType: 'domain',
    parentContextId: null, // Will be set to 'global' during seeding
    parameters: {
      domain: 'moderation'
    },
    dimensionWeights: {
      'admin_approval_accuracy': 1.2,
      'admin_dispute_outcome': 1.1,
      'admin_response_time': 0.9,
      'admin_evidence_quality': 1.0,
      'group_member_confirmation': 1.1,
      'group_dispute_rate': 1.2,
      'group_repeat_offenders': 1.3,
      'group_moderator_diversity': 1.0,
      'group_stability': 0.8
    },
    baselineAdjustments: {},
    detectionRules: [
      {
        type: 'equals',
        parameter: 'domain',
        value: 'moderation',
        weight: 1.0
      }
    ],
    isActive: true,
    tags: ['domain', 'moderation']
  },
  {
    code: 'village_governance',
    name: 'Village Governance',
    description: 'Context for village and local governance',
    contextType: 'domain',
    parentContextId: null, // Will be set to 'global' during seeding
    parameters: {
      domain: 'village_governance'
    },
    dimensionWeights: {
      'village_resource_fairness': 1.3,
      'village_decision_implementation': 1.2,
      'village_community_participation': 1.3,
      'group_moderator_diversity': 1.1,
      'group_stability': 1.2,
      'admin_response_time': 0.8
    },
    baselineAdjustments: {
      // More lenient baseline for response time in areas with limited connectivity
      'admin_response_time': 10
    },
    detectionRules: [
      {
        type: 'equals',
        parameter: 'domain',
        value: 'village_governance',
        weight: 1.0
      }
    ],
    isActive: true,
    tags: ['domain', 'governance', 'village']
  },
  {
    code: 'business',
    name: 'Business Network',
    description: 'Context for business and professional networks',
    contextType: 'domain',
    parentContextId: null, // Will be set to 'global' during seeding
    parameters: {
      domain: 'business'
    },
    dimensionWeights: {
      'business_transaction_trust': 1.3,
      'business_expertise_verification': 1.2,
      'business_relationship_longevity': 1.1,
      'admin_approval_accuracy': 0.9,
      'group_stability': 1.2
    },
    baselineAdjustments: {},
    detectionRules: [
      {
        type: 'equals',
        parameter: 'domain',
        value: 'business',
        weight: 1.0
      }
    ],
    isActive: true,
    tags: ['domain', 'business', 'professional']
  },
  {
    code: 'ngo',
    name: 'NGO & Impact',
    description: 'Context for NGOs and social impact organizations',
    contextType: 'domain',
    parentContextId: null, // Will be set to 'global' during seeding
    parameters: {
      domain: 'ngo'
    },
    dimensionWeights: {
      'ngo_resource_efficiency': 1.3,
      'ngo_transparency': 1.3,
      'ngo_beneficiary_satisfaction': 1.4,
      'group_moderator_diversity': 1.0,
      'admin_evidence_quality': 1.2
    },
    baselineAdjustments: {},
    detectionRules: [
      {
        type: 'equals',
        parameter: 'domain',
        value: 'ngo',
        weight: 1.0
      }
    ],
    isActive: true,
    tags: ['domain', 'ngo', 'impact']
  },
  {
    code: 'knowledge',
    name: 'Knowledge Community',
    description: 'Context for knowledge and learning communities',
    contextType: 'domain',
    parentContextId: null, // Will be set to 'global' during seeding
    parameters: {
      domain: 'knowledge'
    },
    dimensionWeights: {
      'knowledge_content_accuracy': 1.4,
      'knowledge_expertise_level': 1.3,
      'knowledge_contribution_quality': 1.2,
      'admin_evidence_quality': 1.1,
      'group_member_confirmation': 1.0
    },
    baselineAdjustments: {},
    detectionRules: [
      {
        type: 'equals',
        parameter: 'domain',
        value: 'knowledge',
        weight: 1.0
      }
    ],
    isActive: true,
    tags: ['domain', 'knowledge', 'learning']
  },

  // Cultural contexts
  {
    code: 'high_context_culture',
    name: 'High Context Culture',
    description: 'Cultural context where communication relies heavily on implicit understanding and context',
    contextType: 'cultural',
    parentContextId: null, // Will be set to 'global' during seeding
    parameters: {
      culturalContextType: 'high_context'
    },
    dimensionWeights: {
      'admin_evidence_quality': 0.9, // Less emphasis on explicit evidence
      'group_moderator_diversity': 1.2 // More emphasis on diverse perspectives
    },
    baselineAdjustments: {},
    detectionRules: [
      {
        type: 'equals',
        parameter: 'culturalContextType',
        value: 'high_context',
        weight: 1.0
      },
      {
        type: 'contains',
        parameter: 'regions',
        value: 'east_asia',
        weight: 0.8
      },
      {
        type: 'contains',
        parameter: 'regions',
        value: 'south_asia',
        weight: 0.7
      }
    ],
    isActive: true,
    tags: ['cultural', 'high_context']
  },
  {
    code: 'low_context_culture',
    name: 'Low Context Culture',
    description: 'Cultural context where communication is explicit and direct',
    contextType: 'cultural',
    parentContextId: null, // Will be set to 'global' during seeding
    parameters: {
      culturalContextType: 'low_context'
    },
    dimensionWeights: {
      'admin_evidence_quality': 1.2, // More emphasis on explicit evidence
      'admin_approval_accuracy': 1.1 // More emphasis on explicit rules
    },
    baselineAdjustments: {},
    detectionRules: [
      {
        type: 'equals',
        parameter: 'culturalContextType',
        value: 'low_context',
        weight: 1.0
      },
      {
        type: 'contains',
        parameter: 'regions',
        value: 'north_america',
        weight: 0.8
      },
      {
        type: 'contains',
        parameter: 'regions',
        value: 'northern_europe',
        weight: 0.7
      }
    ],
    isActive: true,
    tags: ['cultural', 'low_context']
  },

  // Regional contexts
  {
    code: 'rural',
    name: 'Rural Communities',
    description: 'Context for rural communities with specific needs and constraints',
    contextType: 'regional',
    parentContextId: null, // Will be set to 'global' during seeding
    parameters: {
      regionType: 'rural'
    },
    dimensionWeights: {
      'admin_response_time': 0.8, // Less emphasis due to connectivity challenges
      'village_community_participation': 1.3 // More emphasis on community involvement
    },
    baselineAdjustments: {
      'admin_response_time': 15 // More lenient baseline for response time
    },
    detectionRules: [
      {
        type: 'equals',
        parameter: 'regionType',
        value: 'rural',
        weight: 1.0
      }
    ],
    isActive: true,
    tags: ['regional', 'rural']
  },
  {
    code: 'urban',
    name: 'Urban Communities',
    description: 'Context for urban communities with specific needs and dynamics',
    contextType: 'regional',
    parentContextId: null, // Will be set to 'global' during seeding
    parameters: {
      regionType: 'urban'
    },
    dimensionWeights: {
      'admin_response_time': 1.2, // More emphasis due to better connectivity
      'group_moderator_diversity': 1.2 // More emphasis on diverse perspectives
    },
    baselineAdjustments: {
      'admin_response_time': -5 // Stricter baseline for response time
    },
    detectionRules: [
      {
        type: 'equals',
        parameter: 'regionType',
        value: 'urban',
        weight: 1.0
      }
    ],
    isActive: true,
    tags: ['regional', 'urban']
  },

  // Combined contexts (domain + cultural/regional)
  {
    code: 'village_governance_rural',
    name: 'Rural Village Governance',
    description: 'Context for village governance in rural settings',
    contextType: 'combined',
    parentContextId: null, // Will be set to 'village_governance' during seeding
    parameters: {
      domain: 'village_governance',
      regionType: 'rural'
    },
    dimensionWeights: {},
    baselineAdjustments: {
      'admin_response_time': 20 // Even more lenient for rural village governance
    },
    detectionRules: [
      {
        type: 'equals',
        parameter: 'domain',
        value: 'village_governance',
        weight: 1.0
      },
      {
        type: 'equals',
        parameter: 'regionType',
        value: 'rural',
        weight: 1.0
      }
    ],
    isActive: true,
    tags: ['combined', 'village', 'rural']
  },
  {
    code: 'business_high_context',
    name: 'Business in High Context Cultures',
    description: 'Context for business networks in high context cultural settings',
    contextType: 'combined',
    parentContextId: null, // Will be set to 'business' during seeding
    parameters: {
      domain: 'business',
      culturalContextType: 'high_context'
    },
    dimensionWeights: {
      'business_relationship_longevity': 1.3 // Even more emphasis on relationships
    },
    baselineAdjustments: {},
    detectionRules: [
      {
        type: 'equals',
        parameter: 'domain',
        value: 'business',
        weight: 1.0
      },
      {
        type: 'equals',
        parameter: 'culturalContextType',
        value: 'high_context',
        weight: 1.0
      }
    ],
    isActive: true,
    tags: ['combined', 'business', 'high_context']
  }
];
