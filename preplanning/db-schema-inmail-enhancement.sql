-- Enhanced Database Schema for InMail System
-- Private, Auditable Messaging with Strict Permissions

-- ============================================
-- ENHANCE EXISTING TABLES
-- ============================================

-- Enhance inmail_thread (already exists in v1)
ALTER TABLE inmail_thread
ADD COLUMN thread_type TEXT CHECK (thread_type IN ('group', 'post_response')),
ADD COLUMN surva_cell_id UUID REFERENCES surva_cell(id),
ADD COLUMN is_active BOOLEAN DEFAULT true,
ADD COLUMN archived_at timestamptz,
ADD COLUMN archived_by UUID REFERENCES profile(id);

CREATE INDEX inmail_thread_type_idx ON inmail_thread(thread_type);
CREATE INDEX inmail_thread_group_idx ON inmail_thread(surva_cell_id);
CREATE INDEX inmail_thread_active_idx ON inmail_thread(is_active);

-- Enhance inmail_message (already exists in v1)
ALTER TABLE inmail_message
ADD COLUMN is_read BOOLEAN DEFAULT false,
ADD COLUMN read_at timestamptz,
ADD COLUMN deleted_by_sender BOOLEAN DEFAULT false,
ADD COLUMN deleted_by_recipient BOOLEAN DEFAULT false,
ADD COLUMN edited_at timestamptz,
ADD COLUMN parent_message_id UUID REFERENCES inmail_message(id);

CREATE INDEX inmail_message_read_idx ON inmail_message(is_read);
CREATE INDEX inmail_message_thread_created_idx ON inmail_message(thread_id, created_at DESC);

-- ============================================
-- NEW TABLES
-- ============================================

-- Messaging permissions (who can message whom)
CREATE TABLE inmail_permission (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  from_profile_id UUID NOT NULL REFERENCES profile(id) ON DELETE CASCADE,
  to_profile_id UUID NOT NULL REFERENCES profile(id) ON DELETE CASCADE,
  
  permission_type TEXT NOT NULL CHECK (
    permission_type IN ('group_member', 'post_response', 'verified_response')
  ),
  
  -- Context (at least one must be set)
  surva_cell_id UUID REFERENCES surva_cell(id),
  eo_id UUID REFERENCES eo(id),
  dristi_post_id UUID REFERENCES dristi_post(id),
  
  -- Metadata
  granted_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz,
  is_active BOOLEAN DEFAULT true,
  revoked_at timestamptz,
  revoked_by UUID REFERENCES profile(id),
  revocation_reason TEXT,
  
  created_at timestamptz NOT NULL DEFAULT now(),
  
  UNIQUE(from_profile_id, to_profile_id, permission_type, surva_cell_id, eo_id),
  
  -- Ensure at least one context is set
  CHECK (
    surva_cell_id IS NOT NULL OR 
    eo_id IS NOT NULL OR 
    dristi_post_id IS NOT NULL
  )
);

CREATE INDEX inmail_perm_from_idx ON inmail_permission(from_profile_id);
CREATE INDEX inmail_perm_to_idx ON inmail_permission(to_profile_id);
CREATE INDEX inmail_perm_active_idx ON inmail_permission(is_active);
CREATE INDEX inmail_perm_type_idx ON inmail_permission(permission_type);
CREATE INDEX inmail_perm_group_idx ON inmail_permission(surva_cell_id);

-- Message attachments (optional)
CREATE TABLE inmail_attachment (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id UUID NOT NULL REFERENCES inmail_message(id) ON DELETE CASCADE,
  
  file_hash TEXT NOT NULL,
  file_name TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  mime_type TEXT NOT NULL,
  
  uploaded_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX inmail_attachment_message_idx ON inmail_attachment(message_id);

-- Message reactions (optional - for future)
CREATE TABLE inmail_reaction (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id UUID NOT NULL REFERENCES inmail_message(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES profile(id) ON DELETE CASCADE,
  
  reaction_type TEXT NOT NULL,  -- 'like', 'helpful', etc.
  
  created_at timestamptz NOT NULL DEFAULT now(),
  
  UNIQUE(message_id, profile_id, reaction_type)
);

CREATE INDEX inmail_reaction_message_idx ON inmail_reaction(message_id);

-- ============================================
-- FUNCTIONS
-- ============================================

-- Function: Check if user can send message to another user
CREATE OR REPLACE FUNCTION can_send_inmail(
  p_from_profile_id UUID,
  p_to_profile_id UUID
)
RETURNS BOOLEAN AS $$
DECLARE
  v_can_message BOOLEAN := false;
BEGIN
  -- Check if permission exists
  SELECT EXISTS(
    SELECT 1 FROM inmail_permission
    WHERE from_profile_id = p_from_profile_id
      AND to_profile_id = p_to_profile_id
      AND is_active = true
      AND (expires_at IS NULL OR expires_at > now())
  ) INTO v_can_message;
  
  RETURN v_can_message;
END;
$$ LANGUAGE plpgsql;

-- Function: Get messageable contacts for a user
CREATE OR REPLACE FUNCTION get_inmail_contacts(
  p_profile_id UUID
)
RETURNS TABLE (
  contact_profile_id UUID,
  contact_name TEXT,
  contact_verification_level verification_level,
  permission_type TEXT,
  context_type TEXT,
  context_name TEXT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    ip.to_profile_id,
    p.display_name,
    p.verification_level,
    ip.permission_type,
    CASE 
      WHEN ip.surva_cell_id IS NOT NULL THEN 'group'
      WHEN ip.eo_id IS NOT NULL THEN 'post'
      ELSE 'other'
    END as context_type,
    COALESCE(sc.name, 'Post Response') as context_name
  FROM inmail_permission ip
  JOIN profile p ON ip.to_profile_id = p.id
  LEFT JOIN surva_cell sc ON ip.surva_cell_id = sc.id
  WHERE ip.from_profile_id = p_profile_id
    AND ip.is_active = true
    AND (ip.expires_at IS NULL OR ip.expires_at > now())
  ORDER BY p.display_name;
END;
$$ LANGUAGE plpgsql;

-- Function: Create or get thread between two users
CREATE OR REPLACE FUNCTION get_or_create_inmail_thread(
  p_profile_id_1 UUID,
  p_profile_id_2 UUID,
  p_subject TEXT DEFAULT NULL,
  p_thread_type TEXT DEFAULT 'group',
  p_eo_id UUID DEFAULT NULL,
  p_surva_cell_id UUID DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
  v_thread_id UUID;
  v_participants UUID[];
BEGIN
  -- Sort profile IDs for consistent ordering
  v_participants := ARRAY[p_profile_id_1, p_profile_id_2];
  v_participants := ARRAY(SELECT unnest(v_participants) ORDER BY 1);
  
  -- Try to find existing thread
  SELECT id INTO v_thread_id
  FROM inmail_thread
  WHERE participants = v_participants
    AND is_active = true
  LIMIT 1;
  
  -- Create new thread if not found
  IF v_thread_id IS NULL THEN
    INSERT INTO inmail_thread (
      eo_id,
      subject,
      participants,
      thread_type,
      surva_cell_id
    ) VALUES (
      p_eo_id,
      COALESCE(p_subject, 'Direct Message'),
      v_participants,
      p_thread_type,
      p_surva_cell_id
    )
    RETURNING id INTO v_thread_id;
  END IF;
  
  RETURN v_thread_id;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- TRIGGERS
-- ============================================

-- Trigger: Auto-create permissions when users join same group
CREATE OR REPLACE FUNCTION create_group_inmail_permissions()
RETURNS TRIGGER AS $$
BEGIN
  -- Only process if member is active
  IF NEW.status != 'active' THEN
    RETURN NEW;
  END IF;
  
  -- Create permissions: new member → existing members
  INSERT INTO inmail_permission (
    from_profile_id,
    to_profile_id,
    permission_type,
    surva_cell_id
  )
  SELECT 
    NEW.profile_id,
    scm.profile_id,
    'group_member',
    NEW.surva_cell_id
  FROM surva_cell_member scm
  WHERE scm.surva_cell_id = NEW.surva_cell_id
    AND scm.profile_id != NEW.profile_id
    AND scm.status = 'active'
  ON CONFLICT (from_profile_id, to_profile_id, permission_type, surva_cell_id, eo_id) 
  DO UPDATE SET is_active = true;
  
  -- Create permissions: existing members → new member
  INSERT INTO inmail_permission (
    from_profile_id,
    to_profile_id,
    permission_type,
    surva_cell_id
  )
  SELECT 
    scm.profile_id,
    NEW.profile_id,
    'group_member',
    NEW.surva_cell_id
  FROM surva_cell_member scm
  WHERE scm.surva_cell_id = NEW.surva_cell_id
    AND scm.profile_id != NEW.profile_id
    AND scm.status = 'active'
  ON CONFLICT (from_profile_id, to_profile_id, permission_type, surva_cell_id, eo_id) 
  DO UPDATE SET is_active = true;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER group_member_inmail_trigger
AFTER INSERT ON surva_cell_member
FOR EACH ROW
EXECUTE FUNCTION create_group_inmail_permissions();

-- Trigger: Revoke permissions when user leaves group
CREATE OR REPLACE FUNCTION revoke_group_inmail_permissions()
RETURNS TRIGGER AS $$
BEGIN
  -- Only process if member status changed to inactive
  IF NEW.status = 'inactive' AND OLD.status = 'active' THEN
    -- Revoke permissions
    UPDATE inmail_permission
    SET is_active = false,
        revoked_at = now(),
        revocation_reason = 'Left group'
    WHERE surva_cell_id = NEW.surva_cell_id
      AND (from_profile_id = NEW.profile_id OR to_profile_id = NEW.profile_id)
      AND permission_type = 'group_member';
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER group_member_leave_inmail_trigger
AFTER UPDATE ON surva_cell_member
FOR EACH ROW
EXECUTE FUNCTION revoke_group_inmail_permissions();

-- Trigger: Auto-create permission when verified responds to post
CREATE OR REPLACE FUNCTION create_post_response_inmail_permission()
RETURNS TRIGGER AS $$
DECLARE
  v_post_author_id UUID;
  v_verified_profile_id UUID;
BEGIN
  -- Get the original post author from EO
  SELECT created_by INTO v_post_author_id
  FROM eo
  WHERE id = NEW.eo_id;
  
  -- Get verified entity's profile
  SELECT profile_id INTO v_verified_profile_id
  FROM verified_entity
  WHERE id = NEW.verified_entity_id;
  
  -- Create permission: post author → verified responder
  INSERT INTO inmail_permission (
    from_profile_id,
    to_profile_id,
    permission_type,
    eo_id,
    dristi_post_id
  ) VALUES (
    v_post_author_id,
    v_verified_profile_id,
    'post_response',
    NEW.eo_id,
    NEW.dristi_post_id
  )
  ON CONFLICT (from_profile_id, to_profile_id, permission_type, surva_cell_id, eo_id) 
  DO UPDATE SET is_active = true;
  
  -- Create permission: verified responder → post author
  INSERT INTO inmail_permission (
    from_profile_id,
    to_profile_id,
    permission_type,
    eo_id,
    dristi_post_id
  ) VALUES (
    v_verified_profile_id,
    v_post_author_id,
    'verified_response',
    NEW.eo_id,
    NEW.dristi_post_id
  )
  ON CONFLICT (from_profile_id, to_profile_id, permission_type, surva_cell_id, eo_id) 
  DO UPDATE SET is_active = true;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER dristi_response_inmail_trigger
AFTER INSERT ON dristi_response
FOR EACH ROW
EXECUTE FUNCTION create_post_response_inmail_permission();

-- Trigger: Update thread timestamp on new message
CREATE OR REPLACE FUNCTION update_inmail_thread_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE inmail_thread
  SET updated_at = NEW.created_at
  WHERE id = NEW.thread_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER inmail_message_update_thread_trigger
AFTER INSERT ON inmail_message
FOR EACH ROW
EXECUTE FUNCTION update_inmail_thread_timestamp();

-- ============================================
-- VIEWS
-- ============================================

-- View: User's messageable contacts
CREATE VIEW inmail_contacts AS
SELECT 
  ip.from_profile_id,
  ip.to_profile_id,
  p.display_name as contact_name,
  p.verification_level as contact_verification,
  ip.permission_type,
  sc.name as group_name,
  ip.granted_at,
  CASE 
    WHEN ip.surva_cell_id IS NOT NULL THEN 'Group Member'
    WHEN ip.eo_id IS NOT NULL THEN 'Post Response'
    ELSE 'Other'
  END as permission_context
FROM inmail_permission ip
JOIN profile p ON ip.to_profile_id = p.id
LEFT JOIN surva_cell sc ON ip.surva_cell_id = sc.id
WHERE ip.is_active = true
  AND (ip.expires_at IS NULL OR ip.expires_at > now());

-- View: User's inbox with last message
CREATE VIEW inmail_inbox AS
SELECT 
  it.id as thread_id,
  it.subject,
  it.thread_type,
  it.participants,
  it.updated_at as last_activity,
  im.sender_profile_id as last_sender_id,
  p.display_name as last_sender_name,
  im.content as last_message,
  im.created_at as last_message_at,
  im.is_read,
  sc.name as group_name,
  (
    SELECT COUNT(*)
    FROM inmail_message im2
    WHERE im2.thread_id = it.id
      AND im2.is_read = false
      AND im2.sender_profile_id != ANY(it.participants)
  ) as unread_count
FROM inmail_thread it
LEFT JOIN LATERAL (
  SELECT *
  FROM inmail_message
  WHERE thread_id = it.id
  ORDER BY created_at DESC
  LIMIT 1
) im ON true
LEFT JOIN profile p ON im.sender_profile_id = p.id
LEFT JOIN surva_cell sc ON it.surva_cell_id = sc.id
WHERE it.is_active = true
ORDER BY it.updated_at DESC;

-- View: Message thread with full details
CREATE VIEW inmail_thread_messages AS
SELECT 
  im.id as message_id,
  im.thread_id,
  im.sender_profile_id,
  p.display_name as sender_name,
  p.verification_level as sender_verification,
  im.content,
  im.signature,
  im.is_read,
  im.read_at,
  im.created_at,
  im.edited_at,
  im.parent_message_id,
  it.subject as thread_subject,
  it.thread_type,
  sc.name as group_name
FROM inmail_message im
JOIN inmail_thread it ON im.thread_id = it.id
JOIN profile p ON im.sender_profile_id = p.id
LEFT JOIN surva_cell sc ON it.surva_cell_id = sc.id
WHERE im.deleted_by_sender = false
  AND im.deleted_by_recipient = false
ORDER BY im.created_at ASC;

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================

CREATE INDEX inmail_thread_participants_idx ON inmail_thread USING GIN(participants);
CREATE INDEX inmail_thread_updated_idx ON inmail_thread(updated_at DESC);
CREATE INDEX inmail_message_sender_idx ON inmail_message(sender_profile_id);

-- ============================================
-- COMMENTS
-- ============================================

COMMENT ON TABLE inmail_permission IS 'Defines who can message whom based on group membership or post interactions';
COMMENT ON TABLE inmail_attachment IS 'File attachments for InMail messages';
COMMENT ON FUNCTION can_send_inmail IS 'Check if a user has permission to message another user';
COMMENT ON FUNCTION get_or_create_inmail_thread IS 'Get existing thread or create new one between two users';
COMMENT ON VIEW inmail_contacts IS 'List of users that the current user can message';
COMMENT ON VIEW inmail_inbox IS 'User inbox with last message preview and unread count';
