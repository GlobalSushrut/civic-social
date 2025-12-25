-- Enhanced Database Schema for Groups System
-- Adds support for group posts, approval workflow, issue tracking, and notifications

-- ============================================
-- GROUP POSTS SYSTEM
-- ============================================

-- Group post types and visibility
CREATE TYPE group_post_type AS ENUM ('discussion', 'verification', 'announcement');
CREATE TYPE group_post_visibility AS ENUM ('group_only', 'pending_approval', 'approved', 'rejected');

-- Group posts (discussions, verifications, announcements)
CREATE TABLE group_post (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  surva_cell_id UUID NOT NULL REFERENCES surva_cell(id) ON DELETE CASCADE,
  author_profile_id UUID NOT NULL REFERENCES profile(id),
  
  -- Content
  content TEXT NOT NULL CHECK (char_length(content) <= 500),
  content_hash TEXT NOT NULL,
  media_hashes TEXT[],
  
  -- Type and visibility
  post_type group_post_type NOT NULL,
  visibility group_post_visibility NOT NULL DEFAULT 'group_only',
  
  -- Publishing
  publish_to_nearby BOOLEAN DEFAULT false,
  approved_by UUID REFERENCES profile(id),
  approved_at timestamptz,
  rejection_reason TEXT,
  
  -- Engagement
  reaction_count INTEGER DEFAULT 0,
  reply_count INTEGER DEFAULT 0,
  
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX group_post_cell_idx ON group_post(surva_cell_id);
CREATE INDEX group_post_author_idx ON group_post(author_profile_id);
CREATE INDEX group_post_visibility_idx ON group_post(visibility);
CREATE INDEX group_post_created_idx ON group_post(created_at DESC);

-- Link group posts to public eo (when published to Nearby)
CREATE TABLE group_post_publication (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_post_id UUID NOT NULL REFERENCES group_post(id) ON DELETE CASCADE,
  eo_id UUID NOT NULL REFERENCES eo(id) ON DELETE CASCADE,
  published_by UUID NOT NULL REFERENCES profile(id),
  published_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(group_post_id)
);

CREATE INDEX group_post_pub_post_idx ON group_post_publication(group_post_id);
CREATE INDEX group_post_pub_eo_idx ON group_post_publication(eo_id);

-- ============================================
-- GROUP MEMBER ROLES & PERMISSIONS
-- ============================================

-- Member roles
CREATE TYPE group_member_role AS ENUM ('admin', 'verifier', 'member');

-- Add role to existing members table
ALTER TABLE surva_cell_member
ADD COLUMN role group_member_role DEFAULT 'member',
ADD COLUMN joined_at timestamptz DEFAULT now(),
ADD COLUMN invited_by UUID REFERENCES profile(id);

-- Role permissions
CREATE TABLE group_role_permission (
  role group_member_role PRIMARY KEY,
  can_post BOOLEAN NOT NULL,
  can_approve BOOLEAN NOT NULL,
  can_publish BOOLEAN NOT NULL,
  can_manage_members BOOLEAN NOT NULL,
  can_assign_issues BOOLEAN NOT NULL
);

INSERT INTO group_role_permission VALUES
('admin', true, true, true, true, true),
('verifier', true, true, false, false, true),
('member', true, false, false, false, false);

-- ============================================
-- ISSUE TRACKING & ASSIGNMENT
-- ============================================

-- Track which issues groups are monitoring
CREATE TABLE group_issue_assignment (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  surva_cell_id UUID NOT NULL REFERENCES surva_cell(id) ON DELETE CASCADE,
  eo_id UUID NOT NULL REFERENCES eo(id) ON DELETE CASCADE,
  
  assigned_to UUID REFERENCES profile(id),
  assigned_by UUID NOT NULL REFERENCES profile(id),
  
  status TEXT NOT NULL DEFAULT 'monitoring',  -- 'monitoring', 'investigating', 'resolved'
  priority TEXT,  -- 'low', 'medium', 'high'
  notes TEXT,
  
  assigned_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  
  UNIQUE(surva_cell_id, eo_id)
);

CREATE INDEX group_issue_cell_idx ON group_issue_assignment(surva_cell_id);
CREATE INDEX group_issue_eo_idx ON group_issue_assignment(eo_id);
CREATE INDEX group_issue_assigned_idx ON group_issue_assignment(assigned_to);

-- ============================================
-- EO SOURCE TRACKING
-- ============================================

-- Track where eo came from
ALTER TABLE eo
ADD COLUMN source_type TEXT,  -- 'user_report', 'group_post', 'authority', 'escalated'
ADD COLUMN source_id UUID;    -- Reference to group_post, profile, or other source

CREATE INDEX eo_source_type_idx ON eo(source_type);
CREATE INDEX eo_source_id_idx ON eo(source_id);

-- ============================================
-- NOTIFICATION SYSTEM
-- ============================================

-- Notification types
CREATE TYPE notification_type AS ENUM (
  'new_issue_in_jurisdiction',
  'issue_needs_review',
  'issue_escalated',
  'post_approved',
  'post_rejected',
  'member_joined',
  'member_left',
  'assigned_to_issue'
);

-- Group notifications
CREATE TABLE group_notification (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  surva_cell_id UUID NOT NULL REFERENCES surva_cell(id) ON DELETE CASCADE,
  
  notification_type notification_type NOT NULL,
  
  -- References
  eo_id UUID REFERENCES eo(id),
  group_post_id UUID REFERENCES group_post(id),
  profile_id UUID REFERENCES profile(id),
  
  -- Content
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  
  -- Read tracking
  read_by UUID[] DEFAULT '{}',
  
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX group_notif_cell_idx ON group_notification(surva_cell_id);
CREATE INDEX group_notif_created_idx ON group_notification(created_at DESC);

-- ============================================
-- GROUP ANALYTICS
-- ============================================

-- Track group performance and activity
CREATE TABLE group_analytics (
  surva_cell_id UUID PRIMARY KEY REFERENCES surva_cell(id) ON DELETE CASCADE,
  
  -- Issue metrics
  issues_reported INTEGER DEFAULT 0,
  issues_approved INTEGER DEFAULT 0,
  issues_resolved INTEGER DEFAULT 0,
  issues_escalated INTEGER DEFAULT 0,
  
  -- Post metrics
  posts_total INTEGER DEFAULT 0,
  posts_approved INTEGER DEFAULT 0,
  posts_published INTEGER DEFAULT 0,
  
  -- Member metrics
  active_members INTEGER DEFAULT 0,
  total_members INTEGER DEFAULT 0,
  
  -- Performance metrics
  avg_response_time_hours DECIMAL,
  avg_resolution_time_days DECIMAL,
  approval_rate DECIMAL,
  
  -- Activity score (0-100)
  activity_score INTEGER DEFAULT 0,
  
  last_activity_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- ============================================
-- GROUP JOIN REQUESTS
-- ============================================

-- Handle join requests with location verification
CREATE TABLE group_join_request (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  surva_cell_id UUID NOT NULL REFERENCES surva_cell(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES profile(id),
  
  -- Location verification
  location_proof_hash TEXT NOT NULL,
  gps_coordinates POINT,
  address_proof_hash TEXT,
  
  -- Request details
  reason TEXT,
  status TEXT NOT NULL DEFAULT 'pending',  -- 'pending', 'approved', 'rejected'
  
  -- Review
  reviewed_by UUID REFERENCES profile(id),
  reviewed_at timestamptz,
  rejection_reason TEXT,
  
  requested_at timestamptz NOT NULL DEFAULT now(),
  
  UNIQUE(surva_cell_id, profile_id)
);

CREATE INDEX group_join_cell_idx ON group_join_request(surva_cell_id);
CREATE INDEX group_join_profile_idx ON group_join_request(profile_id);
CREATE INDEX group_join_status_idx ON group_join_request(status);

-- ============================================
-- FUNCTIONS & TRIGGERS
-- ============================================

-- Function to notify group of new issue in jurisdiction
CREATE OR REPLACE FUNCTION notify_groups_of_new_issue()
RETURNS TRIGGER AS $$
BEGIN
  -- Find groups in same jurisdiction
  INSERT INTO group_notification (
    surva_cell_id,
    notification_type,
    eo_id,
    title,
    message
  )
  SELECT 
    sc.id,
    'new_issue_in_jurisdiction',
    NEW.id,
    'New issue in your area',
    'A new ' || NEW.category || ' issue was reported in your jurisdiction'
  FROM surva_cell sc
  WHERE sc.jurisdiction = NEW.location_bucket
    OR NEW.location_bucket LIKE sc.jurisdiction || '%';
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER notify_groups_trigger
AFTER INSERT ON eo
FOR EACH ROW
EXECUTE FUNCTION notify_groups_of_new_issue();

-- Function to update group analytics
CREATE OR REPLACE FUNCTION update_group_analytics()
RETURNS TRIGGER AS $$
BEGIN
  -- Update or insert analytics
  INSERT INTO group_analytics (surva_cell_id, last_activity_at)
  VALUES (NEW.surva_cell_id, now())
  ON CONFLICT (surva_cell_id)
  DO UPDATE SET
    last_activity_at = now(),
    updated_at = now();
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER group_post_analytics_trigger
AFTER INSERT ON group_post
FOR EACH ROW
EXECUTE FUNCTION update_group_analytics();

-- Function to auto-approve join request if location verified
CREATE OR REPLACE FUNCTION check_join_request_auto_approve()
RETURNS TRIGGER AS $$
BEGIN
  -- If location proof is strong, auto-approve
  IF NEW.location_proof_hash IS NOT NULL 
     AND NEW.gps_coordinates IS NOT NULL 
     AND NEW.address_proof_hash IS NOT NULL THEN
    
    NEW.status := 'approved';
    NEW.reviewed_at := now();
    
    -- Add to group
    INSERT INTO surva_cell_member (surva_cell_id, profile_id, role)
    VALUES (NEW.surva_cell_id, NEW.profile_id, 'member');
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER join_request_auto_approve_trigger
BEFORE INSERT ON group_join_request
FOR EACH ROW
EXECUTE FUNCTION check_join_request_auto_approve();

-- Function to create eo when group post is published
CREATE OR REPLACE FUNCTION publish_group_post_to_nearby()
RETURNS TRIGGER AS $$
DECLARE
  new_eo_id UUID;
BEGIN
  -- Only if approved and publish_to_nearby is true
  IF NEW.visibility = 'approved' AND NEW.publish_to_nearby = true THEN
    
    -- Create eo
    INSERT INTO eo (
      created_by,
      category,
      severity,
      location_bucket,
      status,
      source_type,
      source_id
    )
    SELECT 
      NEW.author_profile_id,
      'other',  -- Default, should be specified
      'medium',
      sc.jurisdiction,
      'triaged',  -- Already approved by SURVA
      'group_post',
      NEW.id
    FROM surva_cell sc
    WHERE sc.id = NEW.surva_cell_id
    RETURNING id INTO new_eo_id;
    
    -- Link publication
    INSERT INTO group_post_publication (
      group_post_id,
      eo_id,
      published_by
    ) VALUES (
      NEW.id,
      new_eo_id,
      NEW.approved_by
    );
    
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER publish_group_post_trigger
AFTER UPDATE ON group_post
FOR EACH ROW
WHEN (NEW.visibility = 'approved' AND OLD.visibility != 'approved')
EXECUTE FUNCTION publish_group_post_to_nearby();

-- ============================================
-- VIEWS FOR COMMON QUERIES
-- ============================================

-- View: Group feed with all posts
CREATE VIEW group_feed AS
SELECT 
  gp.*,
  p.profile_address as author_address,
  sc.name as group_name,
  sc.jurisdiction,
  COALESCE(gpp.eo_id, NULL) as published_eo_id
FROM group_post gp
JOIN profile p ON gp.author_profile_id = p.id
JOIN surva_cell sc ON gp.surva_cell_id = sc.id
LEFT JOIN group_post_publication gpp ON gp.id = gpp.group_post_id
ORDER BY gp.created_at DESC;

-- View: Group issues (all issues in jurisdiction)
CREATE VIEW group_issues AS
SELECT 
  sc.id as surva_cell_id,
  sc.name as group_name,
  sc.jurisdiction,
  eo.*,
  gia.assigned_to,
  gia.status as assignment_status
FROM surva_cell sc
CROSS JOIN eo
LEFT JOIN group_issue_assignment gia 
  ON gia.surva_cell_id = sc.id AND gia.eo_id = eo.id
WHERE eo.location_bucket = sc.jurisdiction
   OR eo.location_bucket LIKE sc.jurisdiction || '%'
ORDER BY eo.created_at DESC;

-- View: Group member list with roles
CREATE VIEW group_members AS
SELECT 
  sc.id as surva_cell_id,
  sc.name as group_name,
  scm.profile_id,
  p.profile_address,
  scm.role,
  scm.joined_at,
  pr.reputation_score
FROM surva_cell sc
JOIN surva_cell_member scm ON sc.id = scm.surva_cell_id
JOIN profile p ON scm.profile_id = p.id
LEFT JOIN profile_reputation pr ON p.id = pr.profile_id
ORDER BY scm.role, scm.joined_at;

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================

CREATE INDEX group_post_type_visibility_idx ON group_post(post_type, visibility);
CREATE INDEX group_analytics_activity_idx ON group_analytics(activity_score DESC);
CREATE INDEX group_analytics_last_activity_idx ON group_analytics(last_activity_at DESC);

-- ============================================
-- COMMENTS
-- ============================================

COMMENT ON TABLE group_post IS 'Posts within SURVA groups (discussions, verifications, announcements)';
COMMENT ON TABLE group_post_publication IS 'Links group posts to public eo when published to Nearby feed';
COMMENT ON TABLE group_issue_assignment IS 'Tracks which group members are monitoring which issues';
COMMENT ON TABLE group_notification IS 'Notifications for group members about issues and activity';
COMMENT ON TABLE group_analytics IS 'Performance metrics and activity tracking for groups';
COMMENT ON TABLE group_join_request IS 'Join requests with location verification';
COMMENT ON COLUMN eo.source_type IS 'Tracks where the eo originated (user_report, group_post, authority)';
