export enum Permission {
  // Issue Permissions
  ISSUE_CREATE = 'issue:create',
  ISSUE_VIEW = 'issue:view',
  ISSUE_EDIT = 'issue:edit',
  ISSUE_DELETE = 'issue:delete',
  ISSUE_CONFIRM = 'issue:confirm',
  ISSUE_VOTE = 'issue:vote',
  ISSUE_TRIAGE = 'issue:triage',
  ISSUE_ASSIGN = 'issue:assign',
  ISSUE_RESOLVE = 'issue:resolve',
  ISSUE_ESCALATE = 'issue:escalate',
  
  // Group Permissions
  GROUP_CREATE = 'group:create',
  GROUP_VIEW = 'group:view',
  GROUP_EDIT = 'group:edit',
  GROUP_DELETE = 'group:delete',
  GROUP_MANAGE_MEMBERS = 'group:manage_members',
  GROUP_MANAGE_ROLES = 'group:manage_roles',
  GROUP_MANAGE_CATEGORIES = 'group:manage_categories',
  GROUP_MANAGE_SETTINGS = 'group:manage_settings',
  GROUP_VIEW_ANALYTICS = 'group:view_analytics',
  
  // Member Permissions
  MEMBER_INVITE = 'member:invite',
  MEMBER_APPROVE = 'member:approve',
  MEMBER_REMOVE = 'member:remove',
  MEMBER_BAN = 'member:ban',
  MEMBER_ASSIGN_ROLE = 'member:assign_role',
  
  // Discussion Permissions
  DISCUSSION_CREATE = 'discussion:create',
  DISCUSSION_VIEW = 'discussion:view',
  DISCUSSION_REPLY = 'discussion:reply',
  DISCUSSION_MODERATE = 'discussion:moderate',
  DISCUSSION_DELETE = 'discussion:delete',
  
  // Question Permissions
  QUESTION_ASK = 'question:ask',
  QUESTION_ANSWER = 'question:answer',
  QUESTION_MARK_RESOLVED = 'question:mark_resolved',
  
  // Vote Permissions
  VOTE_CREATE = 'vote:create',
  VOTE_CAST = 'vote:cast',
  VOTE_VIEW_RESULTS = 'vote:view_results',
  VOTE_CLOSE = 'vote:close',
  
  // Budget Permissions
  BUDGET_VIEW = 'budget:view',
  BUDGET_CREATE_EXPENSE = 'budget:create_expense',
  BUDGET_APPROVE_EXPENSE = 'budget:approve_expense',
  BUDGET_MANAGE = 'budget:manage',
  
  // Moderation Permissions
  MODERATE_CONTENT = 'moderate:content',
  MODERATE_USERS = 'moderate:users',
  MODERATE_REPORTS = 'moderate:reports',
  
  // Validator Permissions (SURVA/Hansha)
  VALIDATE_ISSUES = 'validate:issues',
  VALIDATE_ESCALATIONS = 'validate:escalations',
  VALIDATE_EVIDENCE = 'validate:evidence',
  
  // Admin Permissions
  ADMIN_FULL_ACCESS = 'admin:full_access',

  // Reputation Permissions
  VIEW_REPUTATION = 'reputation:view',
  MANAGE_REPUTATION = 'reputation:manage',
}
