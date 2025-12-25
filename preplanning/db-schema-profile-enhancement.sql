-- Enhanced Database Schema for Non-Custodial Profile System
-- 4 Verification Levels: Generic, Voter Verified, Council Member, Authority

-- ============================================
-- PROFILE ENHANCEMENTS
-- ============================================

-- Verification levels
CREATE TYPE verification_level AS ENUM ('generic', 'voter_verified', 'council_member', 'authority');
CREATE TYPE authority_type AS ENUM ('government', 'business', 'professional', 'academic', 'politician', 'journalist');

-- Enhance existing profile table
ALTER TABLE profile
ADD COLUMN verification_level verification_level DEFAULT 'generic',
ADD COLUMN display_name TEXT,
ADD COLUMN bio TEXT CHECK (char_length(bio) <= 500),
ADD COLUMN avatar_hash TEXT,
ADD COLUMN verified_at timestamptz,
ADD COLUMN verified_by UUID REFERENCES profile(id);

CREATE INDEX profile_verification_level_idx ON profile(verification_level);

-- ============================================
-- PROFILE METADATA
-- ============================================

-- Extended profile information
CREATE TABLE profile_metadata (
  profile_id UUID PRIMARY KEY REFERENCES profile(id) ON DELETE CASCADE,
  
  -- Identity proofs (all hashed, never store actual documents)
  identity_proof_hash TEXT,
  location_proof_hash TEXT,
  address_proof_hash TEXT,
  kyc_document_hashes JSONB,  -- Array of document hashes
  
  -- GPS location (for jurisdiction verification)
  last_known_location POINT,
  jurisdiction TEXT,
  
  -- Verification tracking
  verification_application_id UUID,
  verification_votes_received INTEGER DEFAULT 0,
  verification_vote_threshold INTEGER DEFAULT 100,
  
  -- Activity counters
  confirmations_count INTEGER DEFAULT 0,
  disputes_count INTEGER DEFAULT 0,
  evidence_added_count INTEGER DEFAULT 0,
  posts_count INTEGER DEFAULT 0,
  groups_joined INTEGER DEFAULT 0,
  
  -- Reputation & Trust
  reputation_score INTEGER DEFAULT 1,  -- 1-10 scale
  trust_score DECIMAL DEFAULT 0.0,     -- 0.0-1.0 scale
  
  -- Account status
  is_active BOOLEAN DEFAULT true,
  is_banned BOOLEAN DEFAULT false,
  ban_reason TEXT,
  banned_at timestamptz,
  
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX profile_meta_reputation_idx ON profile_metadata(reputation_score DESC);
CREATE INDEX profile_meta_trust_idx ON profile_metadata(trust_score DESC);
CREATE INDEX profile_meta_jurisdiction_idx ON profile_metadata(jurisdiction);

-- ============================================
-- AUTHORITY CREDENTIALS (Level 3)
-- ============================================

-- Official credentials for authorities
CREATE TABLE authority_credentials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES profile(id) ON DELETE CASCADE,
  
  authority_type authority_type NOT NULL,
  
  -- Credential details
  credential_title TEXT NOT NULL,  -- e.g., "Mayor", "CEO", "Doctor", "Professor"
  organization TEXT,               -- e.g., "City Council", "ABC Corp", "General Hospital"
  license_number TEXT,             -- Professional license number
  jurisdiction TEXT,               -- Area of authority
  
  -- Proof documents (hashed)
  credential_proof_hash TEXT NOT NULL,
  additional_proof_hashes TEXT[],
  
  -- Verification
  verified_by UUID REFERENCES star_validator(id),
  verified_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz,          -- Optional expiration
  
  -- Status
  is_active BOOLEAN DEFAULT true,
  revoked_at timestamptz,
  revocation_reason TEXT,
  
  created_at timestamptz NOT NULL DEFAULT now(),
  
  UNIQUE(profile_id, authority_type)
);

CREATE INDEX authority_cred_profile_idx ON authority_credentials(profile_id);
CREATE INDEX authority_cred_type_idx ON authority_credentials(authority_type);
CREATE INDEX authority_cred_active_idx ON authority_credentials(is_active);

-- ============================================
-- VOTER VERIFICATION (Level 1)
-- ============================================

-- Applications for voter verification (community-voted)
CREATE TABLE voter_verification_application (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES profile(id) ON DELETE CASCADE,
  
  -- Application data
  identity_proof_hash TEXT NOT NULL,
  location_proof_hash TEXT NOT NULL,
  gps_coordinates POINT,
  jurisdiction TEXT,
  
  -- Statement
  application_statement TEXT CHECK (char_length(application_statement) <= 1000),
  
  -- Voting
  vote_threshold INTEGER DEFAULT 100,
  current_votes INTEGER DEFAULT 0,
  votes_for INTEGER DEFAULT 0,
  votes_against INTEGER DEFAULT 0,
  
  -- Status
  status TEXT NOT NULL DEFAULT 'pending',  -- 'pending', 'approved', 'rejected'
  
  -- Review
  reviewed_at timestamptz,
  auto_approved BOOLEAN DEFAULT false,
  
  applied_at timestamptz NOT NULL DEFAULT now(),
  
  UNIQUE(profile_id)
);

CREATE INDEX voter_app_profile_idx ON voter_verification_application(profile_id);
CREATE INDEX voter_app_status_idx ON voter_verification_application(status);

-- Votes on voter verification applications
CREATE TABLE voter_verification_vote (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id UUID NOT NULL REFERENCES voter_verification_application(id) ON DELETE CASCADE,
  voter_profile_id UUID NOT NULL REFERENCES profile(id),
  
  vote_value INTEGER NOT NULL,  -- Weighted by reputation (1-10)
  vote_direction BOOLEAN NOT NULL,  -- true = for, false = against
  vote_reason TEXT,
  
  created_at timestamptz NOT NULL DEFAULT now(),
  
  UNIQUE(application_id, voter_profile_id)
);

CREATE INDEX voter_vote_app_idx ON voter_verification_vote(application_id);
CREATE INDEX voter_vote_voter_idx ON voter_verification_vote(voter_profile_id);

-- ============================================
-- COUNCIL VERIFICATION (Level 2)
-- ============================================

-- Applications for council member verification (company-verified)
CREATE TABLE council_verification_application (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES profile(id) ON DELETE CASCADE,
  
  -- KYC Data (all hashed)
  full_name_hash TEXT NOT NULL,
  date_of_birth_hash TEXT NOT NULL,
  address_hash TEXT NOT NULL,
  id_document_hash TEXT NOT NULL,
  address_proof_hash TEXT NOT NULL,
  background_check_hash TEXT,
  
  -- Application
  jurisdiction TEXT,
  motivation TEXT CHECK (char_length(motivation) <= 1000),
  
  -- Company verification
  kyc_verified BOOLEAN DEFAULT false,
  kyc_verified_at timestamptz,
  kyc_verified_by TEXT,  -- Company verifier ID
  
  -- Official stamp
  official_stamp_signature TEXT,
  stamp_issued_at timestamptz,
  
  -- Status
  status TEXT NOT NULL DEFAULT 'pending',  -- 'pending', 'kyc_review', 'approved', 'rejected'
  rejection_reason TEXT,
  
  applied_at timestamptz NOT NULL DEFAULT now(),
  
  UNIQUE(profile_id)
);

CREATE INDEX council_app_profile_idx ON council_verification_application(profile_id);
CREATE INDEX council_app_status_idx ON council_verification_application(status);

-- ============================================
-- CRYPTOGRAPHIC KEYS & SIGNATURES
-- ============================================

-- Store public keys and signatures (private keys NEVER stored)
CREATE TABLE profile_keys (
  profile_id UUID PRIMARY KEY REFERENCES profile(id) ON DELETE CASCADE,
  
  -- Public key (Ed25519)
  public_key TEXT NOT NULL UNIQUE,
  
  -- Key derivation info (for recovery)
  key_derivation_path TEXT,  -- BIP44 path
  
  -- Backup info (encrypted)
  encrypted_seed_backup TEXT,  -- Encrypted with user password
  seed_backup_salt TEXT,
  
  -- Key rotation
  previous_public_keys TEXT[],
  key_rotated_at timestamptz,
  
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Signature verification log
CREATE TABLE signature_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES profile(id),
  
  action_type TEXT NOT NULL,  -- 'post', 'confirm', 'vote', etc.
  action_id UUID,             -- Reference to the action
  
  signature TEXT NOT NULL,
  message_hash TEXT NOT NULL,
  
  verified BOOLEAN NOT NULL,
  verification_timestamp timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX sig_log_profile_idx ON signature_log(profile_id);
CREATE INDEX sig_log_action_idx ON signature_log(action_type, action_id);

-- ============================================
-- PROFILE ACTIVITY LOG
-- ============================================

-- Track all profile actions for reputation
CREATE TABLE profile_activity_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES profile(id),
  
  activity_type TEXT NOT NULL,
  -- 'confirmation', 'dispute', 'evidence_added', 'post_created', 
  -- 'group_joined', 'vote_cast', 'issue_reported', etc.
  
  activity_data JSONB,
  
  -- Reputation impact
  reputation_change INTEGER DEFAULT 0,
  trust_change DECIMAL DEFAULT 0.0,
  
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX profile_activity_profile_idx ON profile_activity_log(profile_id);
CREATE INDEX profile_activity_type_idx ON profile_activity_log(activity_type);
CREATE INDEX profile_activity_created_idx ON profile_activity_log(created_at DESC);

-- ============================================
-- FUNCTIONS & TRIGGERS
-- ============================================

-- Function to update voter verification vote count
CREATE OR REPLACE FUNCTION update_voter_verification_votes()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE voter_verification_application
  SET 
    current_votes = current_votes + NEW.vote_value,
    votes_for = votes_for + CASE WHEN NEW.vote_direction THEN NEW.vote_value ELSE 0 END,
    votes_against = votes_against + CASE WHEN NOT NEW.vote_direction THEN NEW.vote_value ELSE 0 END,
    updated_at = now()
  WHERE id = NEW.application_id;
  
  -- Auto-approve if threshold reached and majority for
  UPDATE voter_verification_application vva
  SET 
    status = 'approved',
    reviewed_at = now(),
    auto_approved = true
  WHERE vva.id = NEW.application_id
    AND vva.status = 'pending'
    AND vva.current_votes >= vva.vote_threshold
    AND vva.votes_for > vva.votes_against;
  
  -- Update profile if approved
  UPDATE profile p
  SET 
    verification_level = 'voter_verified',
    verified_at = now()
  FROM voter_verification_application vva
  WHERE p.id = vva.profile_id
    AND vva.id = NEW.application_id
    AND vva.status = 'approved'
    AND p.verification_level = 'generic';
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER voter_verification_vote_trigger
AFTER INSERT ON voter_verification_vote
FOR EACH ROW
EXECUTE FUNCTION update_voter_verification_votes();

-- Function to update profile metadata on activity
CREATE OR REPLACE FUNCTION update_profile_activity_counts()
RETURNS TRIGGER AS $$
BEGIN
  -- Update activity counters
  UPDATE profile_metadata
  SET 
    confirmations_count = confirmations_count + CASE WHEN NEW.activity_type = 'confirmation' THEN 1 ELSE 0 END,
    disputes_count = disputes_count + CASE WHEN NEW.activity_type = 'dispute' THEN 1 ELSE 0 END,
    evidence_added_count = evidence_added_count + CASE WHEN NEW.activity_type = 'evidence_added' THEN 1 ELSE 0 END,
    posts_count = posts_count + CASE WHEN NEW.activity_type = 'post_created' THEN 1 ELSE 0 END,
    reputation_score = GREATEST(1, LEAST(10, reputation_score + NEW.reputation_change)),
    trust_score = GREATEST(0.0, LEAST(1.0, trust_score + NEW.trust_change)),
    updated_at = now()
  WHERE profile_id = NEW.profile_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER profile_activity_update_trigger
AFTER INSERT ON profile_activity_log
FOR EACH ROW
EXECUTE FUNCTION update_profile_activity_counts();

-- Function to log profile activity
CREATE OR REPLACE FUNCTION log_profile_activity(
  p_profile_id UUID,
  p_activity_type TEXT,
  p_activity_data JSONB DEFAULT NULL,
  p_reputation_change INTEGER DEFAULT 0,
  p_trust_change DECIMAL DEFAULT 0.0
)
RETURNS VOID AS $$
BEGIN
  INSERT INTO profile_activity_log (
    profile_id,
    activity_type,
    activity_data,
    reputation_change,
    trust_change
  ) VALUES (
    p_profile_id,
    p_activity_type,
    p_activity_data,
    p_reputation_change,
    p_trust_change
  );
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- VIEWS FOR COMMON QUERIES
-- ============================================

-- View: Complete profile with metadata
CREATE VIEW profile_complete AS
SELECT 
  p.*,
  pm.reputation_score,
  pm.trust_score,
  pm.confirmations_count,
  pm.disputes_count,
  pm.evidence_added_count,
  pm.posts_count,
  pm.groups_joined,
  pm.jurisdiction,
  pk.public_key,
  ac.authority_type,
  ac.credential_title,
  ac.organization
FROM profile p
LEFT JOIN profile_metadata pm ON p.id = pm.profile_id
LEFT JOIN profile_keys pk ON p.id = pk.profile_id
LEFT JOIN authority_credentials ac ON p.id = ac.profile_id AND ac.is_active = true;

-- View: Verification applications pending
CREATE VIEW pending_verifications AS
SELECT 
  'voter' as verification_type,
  vva.id,
  vva.profile_id,
  p.profile_address,
  vva.current_votes,
  vva.vote_threshold,
  vva.applied_at
FROM voter_verification_application vva
JOIN profile p ON vva.profile_id = p.id
WHERE vva.status = 'pending'
UNION ALL
SELECT 
  'council' as verification_type,
  cva.id,
  cva.profile_id,
  p.profile_address,
  NULL as current_votes,
  NULL as vote_threshold,
  cva.applied_at
FROM council_verification_application cva
JOIN profile p ON cva.profile_id = p.id
WHERE cva.status = 'pending';

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================

CREATE INDEX profile_activity_log_profile_created_idx ON profile_activity_log(profile_id, created_at DESC);
CREATE INDEX signature_log_verified_idx ON signature_log(verified);

-- ============================================
-- COMMENTS
-- ============================================

COMMENT ON TABLE profile_metadata IS 'Extended profile information including reputation, activity, and verification data';
COMMENT ON TABLE authority_credentials IS 'Official credentials for Level 3 (Authority) profiles';
COMMENT ON TABLE voter_verification_application IS 'Applications for Level 1 (Voter Verified) via community voting';
COMMENT ON TABLE council_verification_application IS 'Applications for Level 2 (Council Member) via company KYC';
COMMENT ON TABLE profile_keys IS 'Public keys for non-custodial identity (private keys NEVER stored)';
COMMENT ON TABLE signature_log IS 'Log of all cryptographic signatures for audit trail';
COMMENT ON TABLE profile_activity_log IS 'Complete activity log for reputation and trust calculation';

COMMENT ON COLUMN profile.verification_level IS 'Profile verification tier: generic (0), voter_verified (1), council_member (2), authority (3)';
COMMENT ON COLUMN profile_metadata.reputation_score IS 'User reputation on 1-10 scale, affects vote weight';
COMMENT ON COLUMN profile_metadata.trust_score IS 'Trust score on 0.0-1.0 scale, calculated from activity';
