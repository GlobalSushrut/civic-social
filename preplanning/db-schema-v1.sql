-- V1 database schema (PostgreSQL)
-- Extensions (optional): CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Enums
CREATE TYPE eo_status AS ENUM ('open','triaged','quarantined','escalated','published','resolved','disputed');
CREATE TYPE eo_category AS ENUM ('road','power','water','fire','health','safety','other');
CREATE TYPE eo_severity AS ENUM ('small','medium','dangerous');
CREATE TYPE validator_role AS ENUM ('surva_group','hansha','star');

-- Profiles & Devices
CREATE TABLE profile (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_address TEXT UNIQUE NOT NULL,
  root_public_key_commitment TEXT NOT NULL,
  recovery_commitment TEXT NOT NULL,
  jurisdiction_commitment TEXT NOT NULL,
  initial_proof_root TEXT NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE device (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES profile(id) ON DELETE CASCADE,
  device_pubkey_commitment TEXT NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  revoked_at timestamptz
);
CREATE INDEX device_profile_idx ON device(profile_id);

-- Anti-replay nonce (per device)
CREATE TABLE request_nonce (
  id BIGSERIAL PRIMARY KEY,
  device_id UUID NOT NULL REFERENCES device(id) ON DELETE CASCADE,
  nonce TEXT NOT NULL,
  time_bucket TEXT NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (device_id, nonce)
);

-- SURVA cells and members
CREATE TABLE surva_cell (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  jurisdiction TEXT NOT NULL,
  domain TEXT,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE surva_cell_member (
  surva_cell_id UUID NOT NULL REFERENCES surva_cell(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES profile(id) ON DELETE CASCADE,
  PRIMARY KEY (surva_cell_id, profile_id)
);

-- Hansha validators
CREATE TABLE hansha_validator (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES profile(id) ON DELETE CASCADE,
  domain TEXT NOT NULL,
  jurisdiction TEXT NOT NULL,
  verified_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(profile_id, domain, jurisdiction)
);

-- Star validators (authorities)
CREATE TABLE star_validator (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES profile(id) ON DELETE CASCADE,
  domain TEXT NOT NULL,
  jurisdiction TEXT NOT NULL,
  verified_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(profile_id, domain, jurisdiction)
);

-- Evidence Objects
CREATE TABLE eo (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hash TEXT UNIQUE NOT NULL,
  created_by UUID NOT NULL REFERENCES profile(id),
  category eo_category NOT NULL,
  severity eo_severity NOT NULL,
  location_bucket TEXT NOT NULL,
  time_bucket TEXT NOT NULL,
  evidence_root TEXT,
  status eo_status NOT NULL DEFAULT 'open',
  audit_head_hash TEXT,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX eo_loc_bucket_idx ON eo(location_bucket);
CREATE INDEX eo_status_idx ON eo(status);
CREATE INDEX eo_cat_idx ON eo(category);
CREATE INDEX eo_time_bucket_idx ON eo(time_bucket);

CREATE TABLE eo_evidence (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  eo_id UUID NOT NULL REFERENCES eo(id) ON DELETE CASCADE,
  media_hash TEXT NOT NULL,
  media_type TEXT NOT NULL,
  storage_url TEXT NOT NULL,
  created_by UUID NOT NULL REFERENCES profile(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (eo_id, media_hash)
);
CREATE INDEX eo_evidence_eo_idx ON eo_evidence(eo_id);

CREATE TABLE eo_confirmation (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  eo_id UUID NOT NULL REFERENCES eo(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES profile(id),
  value BOOLEAN NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(eo_id, profile_id)
);
CREATE INDEX eo_confirmation_eo_idx ON eo_confirmation(eo_id);

-- Duplicate mapping (soft merge graph)
CREATE TABLE eo_duplicate (
  parent_eo_id UUID NOT NULL REFERENCES eo(id) ON DELETE CASCADE,
  child_eo_id UUID NOT NULL REFERENCES eo(id) ON DELETE CASCADE,
  PRIMARY KEY (parent_eo_id, child_eo_id)
);

-- Validation votes/actions (SURVA/Hansha/Star)
CREATE TYPE validation_action AS ENUM (
  'approve','quarantine','escalate','ack','under_review','resolved','request_evidence','publish_candidate'
);

CREATE TABLE validation_action_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  eo_id UUID NOT NULL REFERENCES eo(id) ON DELETE CASCADE,
  actor_profile_id UUID NOT NULL REFERENCES profile(id),
  actor_role validator_role NOT NULL,
  action validation_action NOT NULL,
  checklist_json JSONB,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX val_action_eo_idx ON validation_action_log(eo_id);
CREATE INDEX val_action_actor_idx ON validation_action_log(actor_profile_id);

-- Dristi publication (projection)
CREATE TABLE dristi_publication (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  eo_id UUID NOT NULL REFERENCES eo(id) ON DELETE CASCADE,
  status TEXT NOT NULL,
  published_at timestamptz,
  UNIQUE (eo_id)
);

-- Inmail (EO-linked, private but auditable)
CREATE TABLE inmail_thread (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  eo_id UUID NOT NULL REFERENCES eo(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX inmail_thread_eo_idx ON inmail_thread(eo_id);

CREATE TABLE inmail_message (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  thread_id UUID NOT NULL REFERENCES inmail_thread(id) ON DELETE CASCADE,
  sender_profile_id UUID NOT NULL REFERENCES profile(id),
  sender_role validator_role NOT NULL,
  message_hash TEXT NOT NULL,
  storage_url TEXT,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX inmail_msg_thread_idx ON inmail_message(thread_id);

-- Append-only events
CREATE TABLE event_log (
  id BIGSERIAL PRIMARY KEY,
  eo_id UUID,
  profile_id UUID,
  prev_event_hash TEXT,
  event_hash TEXT UNIQUE NOT NULL,
  event_type TEXT NOT NULL,
  payload_canonical_json JSONB NOT NULL,
  actor_commitment TEXT NOT NULL,
  signer_profile_addr TEXT,
  signer_role TEXT,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX event_log_eo_idx ON event_log(eo_id);
CREATE INDEX event_log_prev_idx ON event_log(prev_event_hash);
CREATE INDEX event_log_time_idx ON event_log(created_at);

-- Checkpoints (Merkle roots)
CREATE TABLE checkpoint (
  id BIGSERIAL PRIMARY KEY,
  window_start timestamptz NOT NULL,
  window_end timestamptz NOT NULL,
  merkle_root TEXT NOT NULL,
  witnesses JSONB,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX checkpoint_time_idx ON checkpoint(window_start, window_end);
