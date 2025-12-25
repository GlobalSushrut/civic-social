import { Permission } from './permissions.enum';

export interface Role {
  name: string;
  permissions: Permission[];
  weight: number; // For voting weight
  description: string;
}

export const ROLES: Record<string, Role> = {
  // Anonymous (Level 0)
  ANONYMOUS: {
    name: 'anonymous',
    permissions: [
      Permission.ISSUE_VIEW,
      Permission.GROUP_VIEW,
      Permission.DISCUSSION_VIEW,
    ],
    weight: 0,
    description: 'Can browse and read only',
  },

  // Basic Member (Level 1 - DID only)
  MEMBER: {
    name: 'member',
    permissions: [
      Permission.ISSUE_CREATE,
      Permission.ISSUE_VIEW,
      Permission.ISSUE_CONFIRM,
      Permission.ISSUE_VOTE,
      Permission.GROUP_VIEW,
      Permission.DISCUSSION_CREATE,
      Permission.DISCUSSION_VIEW,
      Permission.DISCUSSION_REPLY,
      Permission.QUESTION_ASK,
      Permission.QUESTION_ANSWER,
      Permission.VOTE_CAST,
      Permission.VOTE_VIEW_RESULTS,
      Permission.BUDGET_VIEW,
    ],
    weight: 1,
    description: 'Basic member with DID',
  },

  // Verified Member (Level 2 - Phone verified)
  VERIFIED_MEMBER: {
    name: 'verified_member',
    permissions: [],
    weight: 3,
    description: 'Phone verified member',
  },

  // Trusted Member (Level 3 - ID verified)
  TRUSTED_MEMBER: {
    name: 'trusted_member',
    permissions: [],
    weight: 5,
    description: 'ID verified member with high trust',
  },

  // Moderator
  MODERATOR: {
    name: 'moderator',
    permissions: [],
    weight: 10,
    description: 'Can moderate content and users',
  },

  // Validator (SURVA/Hansha)
  VALIDATOR: {
    name: 'validator',
    permissions: [],
    weight: 15,
    description: 'Can validate and triage issues',
  },

  // Admin
  ADMIN: {
    name: 'admin',
    permissions: [],
    weight: 100,
    description: 'Full group control',
  },

  // Authority (Government/Official)
  AUTHORITY: {
    name: 'authority',
    permissions: [],
    weight: 1000,
    description: 'Government or official authority',
  },
};

// Populate inherited permissions after ROLES is defined
ROLES.VERIFIED_MEMBER.permissions = [
  ...ROLES.MEMBER.permissions,
  Permission.MEMBER_INVITE,
  Permission.VOTE_CREATE,
];

ROLES.TRUSTED_MEMBER.permissions = [
  ...ROLES.VERIFIED_MEMBER.permissions,
  Permission.ISSUE_ESCALATE,
  Permission.BUDGET_CREATE_EXPENSE,
];

ROLES.MODERATOR.permissions = [
  ...ROLES.TRUSTED_MEMBER.permissions,
  Permission.ISSUE_EDIT,
  Permission.ISSUE_TRIAGE,
  Permission.ISSUE_ASSIGN,
  Permission.DISCUSSION_MODERATE,
  Permission.DISCUSSION_DELETE,
  Permission.MODERATE_CONTENT,
  Permission.MODERATE_REPORTS,
  Permission.MEMBER_APPROVE,
  Permission.QUESTION_MARK_RESOLVED,
];

ROLES.VALIDATOR.permissions = [
  ...ROLES.MODERATOR.permissions,
  Permission.VALIDATE_ISSUES,
  Permission.VALIDATE_ESCALATIONS,
  Permission.VALIDATE_EVIDENCE,
  Permission.ISSUE_RESOLVE,
];

ROLES.ADMIN.permissions = [
  ...ROLES.VALIDATOR.permissions,
  Permission.ISSUE_DELETE,
  Permission.GROUP_EDIT,
  Permission.GROUP_DELETE,
  Permission.GROUP_MANAGE_MEMBERS,
  Permission.GROUP_MANAGE_ROLES,
  Permission.GROUP_MANAGE_CATEGORIES,
  Permission.GROUP_MANAGE_SETTINGS,
  Permission.GROUP_VIEW_ANALYTICS,
  Permission.MEMBER_REMOVE,
  Permission.MEMBER_BAN,
  Permission.MEMBER_ASSIGN_ROLE,
  Permission.VOTE_CLOSE,
  Permission.BUDGET_APPROVE_EXPENSE,
  Permission.BUDGET_MANAGE,
  Permission.MODERATE_USERS,
  Permission.ADMIN_FULL_ACCESS,
];

ROLES.AUTHORITY.permissions = [
  ...ROLES.ADMIN.permissions,
  Permission.ISSUE_RESOLVE,
  Permission.VALIDATE_ISSUES,
];

// Helper function to check if role has permission
export function hasPermission(role: string, permission: Permission): boolean {
  const roleObj = ROLES[role.toUpperCase()];
  if (!roleObj) return false;
  return roleObj.permissions.includes(permission);
}

// Helper function to get voting weight
export function getVotingWeight(role: string, verificationLevel: number): number {
  const roleObj = ROLES[role.toUpperCase()];
  const baseWeight = roleObj?.weight || 1;
  
  // Multiply by verification level
  // Level 0 (anonymous): 0x
  // Level 1 (DID): 1x
  // Level 2 (phone): 3x
  // Level 3 (ID): 5x
  // Level 4 (biometric): 10x
  // Level 5 (hardware key): 20x
  const verificationMultiplier = [0, 1, 3, 5, 10, 20][verificationLevel] || 1;
  
  return baseWeight * verificationMultiplier;
}
