-- Enhanced Database Schema for Verification System
-- Adds support for individual verification, community voting, and Dristi posts

-- ============================================
-- VERIFICATION SYSTEM
-- ============================================

-- Verification types
CREATE TYPE verification_type AS ENUM ('community_voted', 'company_verified', 'authority');
CREATE TYPE verification_status AS ENUM ('pending', 'approved', 'rejected', 'revoked');

-- Individual verification applications
CREATE TABLE verification_application (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES profile(id) ON DELETE CASCADE,
  verification_type verification_type NOT NULL,
  status verification_status NOT NULL DEFAULT 'pending',
  
  -- Application data
  full_name TEXT NOT NULL,
  identity_proof_hash TEXT NOT NULL,           -- Hash of ID document
  location_proof_hash TEXT,                    -- Hash of address proof
  credentials_json JSONB,                      -- Professional credentials, etc.
  
  -- For community voting
  vote_threshold INTEGER DEFAULT 100,          -- Votes needed
  current_votes INTEGER DEFAULT 0,
  
  -- For company verification
  kyc_document_hash TEXT,
  company_verification_proof TEXT,
  
  -- Metadata
  applied_at timestamptz NOT NULL DEFAULT now(),
  reviewed_at timestamptz,
  reviewed_by UUID REFERENCES profile(id),
  rejection_reason TEXT,
  
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX verification_app_profile_idx ON verification_application(profile_id);
CREATE INDEX verification_app_status_idx ON verification_application(status);

-- Community votes for verification
CREATE TABLE verification_vote (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id UUID NOT NULL REFERENCES verification_application(id) ON DELETE CASCADE,
  voter_profile_id UUID NOT NULL REFERENCES profile(id),
  
  vote_value INTEGER NOT NULL,                 -- Weighted vote (1-10 based on voter's reputation)
  vote_reason TEXT,
  
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(application_id, voter_profile_id)
);

CREATE INDEX verification_vote_app_idx ON verification_vote(application_id);

-- Verified entities (individuals and groups)
CREATE TABLE verified_entity (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES profile(id),      -- For individuals
  surva_cell_id UUID REFERENCES surva_cell(id), -- For groups
  
  entity_type TEXT NOT NULL,                   -- 'individual', 'group', 'authority'
  verification_type verification_type NOT NULL,
  
  -- Entity details
  display_name TEXT NOT NULL,
  title TEXT,                                  -- e.g., "Public Health Expert"
  jurisdiction TEXT,
  credentials_json JSONB,
  
  -- Verification proof
  verification_proof_hash TEXT NOT NULL,       -- Cryptographic proof
  verification_signature TEXT NOT NULL,
  
  verified_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz,                      -- Optional expiration
  
  created_at timestamptz NOT NULL DEFAULT now(),
  
  CONSTRAINT entity_reference_check CHECK (
    (profile_id IS NOT NULL AND surva_cell_id IS NULL) OR
    (profile_id IS NULL AND surva_cell_id IS NOT NULL)
  )
);

CREATE INDEX verified_entity_profile_idx ON verified_entity(profile_id);
CREATE INDEX verified_entity_group_idx ON verified_entity(surva_cell_id);

-- ============================================
-- DRISTI (VERIFIED FEED) SYSTEM
-- ============================================

-- Enhanced Dristi publication
CREATE TABLE dristi_post (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  verified_entity_id UUID NOT NULL REFERENCES verified_entity(id),
  
  -- Content
  content TEXT NOT NULL,                       -- Max 1000 chars
  content_hash TEXT NOT NULL,                  -- Hash for immutability
  media_hashes TEXT[],                         -- Array of media hashes
  
  -- Metadata
  post_type TEXT NOT NULL,                     -- 'announcement', 'report', 'advisory', etc.
  jurisdiction TEXT,                           -- Relevant jurisdiction
  tags TEXT[],
  
  -- Engagement
  view_count INTEGER DEFAULT 0,
  response_count INTEGER DEFAULT 0,
  
  -- Cryptographic proof
  signature TEXT NOT NULL,                     -- Cryptographic signature
  merkle_root TEXT,                            -- Merkle root for this post
  checkpoint_id BIGINT REFERENCES checkpoint(id),
  
  -- Linking to evidence objects (optional)
  eo_id UUID REFERENCES eo(id),
  
  published_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX dristi_post_entity_idx ON dristi_post(verified_entity_id);
CREATE INDEX dristi_post_published_idx ON dristi_post(published_at DESC);
CREATE INDEX dristi_post_jurisdiction_idx ON dristi_post(jurisdiction);

-- Responses to Dristi posts (only from verified entities)
CREATE TABLE dristi_response (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES dristi_post(id) ON DELETE CASCADE,
  verified_entity_id UUID NOT NULL REFERENCES verified_entity(id),
  parent_response_id UUID REFERENCES dristi_response(id), -- For threading
  
  content TEXT NOT NULL,                       -- Max 500 chars
  content_hash TEXT NOT NULL,
  
  -- Cryptographic proof
  signature TEXT NOT NULL,
  
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX dristi_response_post_idx ON dristi_response(post_id);
CREATE INDEX dristi_response_entity_idx ON dristi_response(verified_entity_id);
CREATE INDEX dristi_response_parent_idx ON dristi_response(parent_response_id);

-- ============================================
-- GROUP VERIFICATION
-- ============================================

-- SURVA group verification status
CREATE TABLE surva_cell_verification (
  surva_cell_id UUID PRIMARY KEY REFERENCES surva_cell(id) ON DELETE CASCADE,
  
  status verification_status NOT NULL DEFAULT 'pending',
  
  -- Verification proof
  jurisdiction_proof_hash TEXT NOT NULL,
  member_consensus_proof TEXT,                 -- Proof of member consensus
  
  -- Approval
  approved_by UUID REFERENCES star_validator(id),
  approved_at timestamptz,
  
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- ============================================
-- ANALYTICS & TRACKING
-- ============================================

-- Track views on Dristi posts
CREATE TABLE dristi_post_view (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES dristi_post(id) ON DELETE CASCADE,
  viewer_profile_id UUID REFERENCES profile(id),
  
  viewed_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX dristi_view_post_idx ON dristi_post_view(post_id);

-- Track reputation for verification voting
CREATE TABLE profile_reputation (
  profile_id UUID PRIMARY KEY REFERENCES profile(id) ON DELETE CASCADE,
  
  reputation_score INTEGER DEFAULT 1,          -- 1-10 scale
  issues_reported INTEGER DEFAULT 0,
  issues_confirmed INTEGER DEFAULT 0,
  verification_votes_cast INTEGER DEFAULT 0,
  verification_votes_correct INTEGER DEFAULT 0,
  
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- ============================================
-- FUNCTIONS & TRIGGERS
-- ============================================

-- Function to update verification vote count
CREATE OR REPLACE FUNCTION update_verification_vote_count()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE verification_application
  SET current_votes = (
    SELECT COALESCE(SUM(vote_value), 0)
    FROM verification_vote
    WHERE application_id = NEW.application_id
  ),
  updated_at = now()
  WHERE id = NEW.application_id;
  
  -- Auto-approve if threshold reached
  UPDATE verification_application
  SET status = 'approved',
      reviewed_at = now()
  WHERE id = NEW.application_id
    AND status = 'pending'
    AND current_votes >= vote_threshold;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER verification_vote_count_trigger
AFTER INSERT ON verification_vote
FOR EACH ROW
EXECUTE FUNCTION update_verification_vote_count();

-- Function to update response count
CREATE OR REPLACE FUNCTION update_dristi_response_count()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE dristi_post
  SET response_count = response_count + 1
  WHERE id = NEW.post_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER dristi_response_count_trigger
AFTER INSERT ON dristi_response
FOR EACH ROW
EXECUTE FUNCTION update_dristi_response_count();

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================

CREATE INDEX dristi_post_view_count_idx ON dristi_post(view_count DESC);
CREATE INDEX dristi_post_response_count_idx ON dristi_post(response_count DESC);
CREATE INDEX profile_reputation_score_idx ON profile_reputation(reputation_score DESC);

-- ============================================
-- COMMENTS
-- ============================================

COMMENT ON TABLE verification_application IS 'Applications for individual verification via community voting or company process';
COMMENT ON TABLE verification_vote IS 'Community votes for verification applications (weighted by reputation)';
COMMENT ON TABLE verified_entity IS 'Verified individuals and groups who can post to Dristi';
COMMENT ON TABLE dristi_post IS 'Official posts on the Verified feed (Dristi) - immutable public record';
COMMENT ON TABLE dristi_response IS 'Responses to Dristi posts (only from verified entities)';
COMMENT ON TABLE surva_cell_verification IS 'Verification status for SURVA groups';
COMMENT ON TABLE profile_reputation IS 'User reputation scores for weighted voting';
