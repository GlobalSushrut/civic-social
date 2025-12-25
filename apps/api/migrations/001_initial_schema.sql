-- ============================================
-- PHASE 1: FOUNDATION - COMPLETE DATABASE SCHEMA
-- ============================================
-- PostgreSQL 14+ with PostGIS extension
-- Tasks 1-20: Database Setup

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "postgis";

-- ============================================
-- ENUMS
-- ============================================

-- Core EO (Evidence Object / Issue) Enums
CREATE TYPE eo_status AS ENUM (
  'open',
  'triaged',
  'quarantined',
  'escalated',
  'published',
  'resolved',
  'disputed'
);

CREATE TYPE eo_category AS ENUM (
  'road',
  'power',
  'water',
  'fire',
  'health',
  'safety',
  'other'
);

CREATE TYPE eo_severity AS ENUM (
  'small',
  'medium',
  'dangerous'
);

CREATE TYPE validator_role AS ENUM (
  'surva_group',
  'hansha',
  'star'
);

CREATE TYPE validation_action AS ENUM (
  'approve',
  'quarantine',
  'escalate',
  'ack',
  'under_review',
  'resolved',
  'request_evidence',
  'publish_candidate'
);

-- Verification Levels
CREATE TYPE verification_level AS ENUM (
  'unverified',
  'voter',
  'council',
  'authority'
);

-- Group/Business Enums
CREATE TYPE group_tier AS ENUM (
  'community',      -- Free forever
  'star_business'   -- Paid rental ($10-$100/month)
);

CREATE TYPE business_group_type AS ENUM (
  'company',
  'rental_space',
  'business_association',
  'service_provider',
  'educational',
  'other'
);

CREATE TYPE subscription_status AS ENUM (
  'trial',
  'active',
  'past_due',
  'canceled',
  'suspended'
);

CREATE TYPE payment_status AS ENUM (
  'pending',
  'paid',
  'failed',
  'refunded',
  'partially_refunded'
);

CREATE TYPE data_privacy_level AS ENUM (
  'open_source',    -- Community groups: data can be used (anonymized)
  'zk_private'      -- Business groups: ZK proof encrypted, never used
);

-- Marketplace Enums
CREATE TYPE listing_type AS ENUM (
  'product',
  'service',
  'rental',
  'job',
  'event'
);

CREATE TYPE listing_status AS ENUM (
  'draft',
  'active',
  'sold',
  'expired',
  'removed'
);

CREATE TYPE pricing_type AS ENUM (
  'fixed',
  'auction',
  'negotiable'
);

CREATE TYPE transaction_status AS ENUM (
  'pending',
  'in_escrow',
  'completed',
  'disputed',
  'refunded',
  'canceled'
);

-- InMail Enums
CREATE TYPE inmail_permission_type AS ENUM (
  'free',
  'paid',
  'blocked'
);

CREATE TYPE message_type AS ENUM (
  'text',
  'payment_request',
  'payment_confirmation',
  'file'
);

-- Event Enums
CREATE TYPE event_status AS ENUM (
  'draft',
  'pending_approval',
  'approved',
  'rejected',
  'published',
  'canceled',
  'completed'
);

CREATE TYPE event_type AS ENUM (
  'meeting',
  'workshop',
  'social',
  'conference',
  'webinar',
  'other'
);

CREATE TYPE rsvp_status AS ENUM (
  'going',
  'maybe',
  'not_going',
  'waitlist'
);

-- Application Status
CREATE TYPE application_status AS ENUM (
  'pending',
  'approved',
  'rejected',
  'withdrawn'
);

-- ============================================
-- CORE TABLES: PROFILES & IDENTITY
-- ============================================

-- Task 3: Profile table
CREATE TABLE profile (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_address TEXT UNIQUE NOT NULL,
  root_public_key_commitment TEXT NOT NULL,
  recovery_commitment TEXT NOT NULL,
  jurisdiction_commitment TEXT NOT NULL,
  initial_proof_root TEXT NOT NULL,
  
  -- Profile Information
  display_name TEXT,
  bio TEXT,
  avatar_url TEXT,
  cover_image_url TEXT,
  location TEXT,
  website TEXT,
  
  -- Verification
  verification_level verification_level DEFAULT 'unverified',
  verified_at TIMESTAMPTZ,
  
  -- Reputation
  reputation_score INTEGER DEFAULT 0,
  trust_score DECIMAL(5,2) DEFAULT 0.0,
  
  -- Privacy
  is_public BOOLEAN DEFAULT true,
  
  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_active_at TIMESTAMPTZ
);

CREATE INDEX profile_address_idx ON profile(profile_address);
CREATE INDEX profile_verification_idx ON profile(verification_level);
CREATE INDEX profile_location_idx ON profile(location);

-- Task 4: Profile keys table (Ed25519)
CREATE TABLE profile_keys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES profile(id) ON DELETE CASCADE,
  public_key TEXT NOT NULL,
  key_type TEXT NOT NULL DEFAULT 'ed25519',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  revoked_at TIMESTAMPTZ,
  UNIQUE(profile_id, public_key)
);

CREATE INDEX profile_keys_profile_idx ON profile_keys(profile_id);

-- Device management
CREATE TABLE device (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES profile(id) ON DELETE CASCADE,
  device_pubkey_commitment TEXT NOT NULL,
  device_name TEXT,
  device_type TEXT,
  last_used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  revoked_at TIMESTAMPTZ
);

CREATE INDEX device_profile_idx ON device(profile_id);

-- Anti-replay nonce (per device)
CREATE TABLE request_nonce (
  id BIGSERIAL PRIMARY KEY,
  device_id UUID NOT NULL REFERENCES device(id) ON DELETE CASCADE,
  nonce TEXT NOT NULL,
  time_bucket TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (device_id, nonce)
);

CREATE INDEX request_nonce_device_idx ON request_nonce(device_id);

-- ============================================
-- VERIFICATION SYSTEM
-- ============================================

-- Task 5: Verification level table
CREATE TABLE verification_level_config (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  level verification_level NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  requirements JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Task 6: Verification application table
CREATE TABLE verification_application (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES profile(id) ON DELETE CASCADE,
  requested_level verification_level NOT NULL,
  status application_status DEFAULT 'pending',
  
  -- Application Data
  documents JSONB,
  notes TEXT,
  
  -- Review
  reviewed_by UUID REFERENCES profile(id),
  reviewed_at TIMESTAMPTZ,
  rejection_reason TEXT,
  
  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX verification_app_profile_idx ON verification_application(profile_id);
CREATE INDEX verification_app_status_idx ON verification_application(status);

-- ============================================
-- GROUPS (SURVA CELLS)
-- ============================================

-- Task 7: Surva cell table (Groups)
CREATE TABLE surva_cell (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  
  -- Location
  jurisdiction TEXT NOT NULL,
  location GEOGRAPHY(POINT, 4326),
  address TEXT,
  
  -- Group Type
  tier group_tier DEFAULT 'community',
  business_type business_group_type,
  domain TEXT,
  
  -- Privacy
  data_privacy_level data_privacy_level DEFAULT 'open_source',
  is_public BOOLEAN DEFAULT true,
  requires_approval BOOLEAN DEFAULT false,
  
  -- Branding
  logo_url TEXT,
  cover_image_url TEXT,
  theme_colors JSONB,
  
  -- Settings
  settings JSONB,
  
  -- Subscription (for business groups)
  subscription_id UUID,
  subscription_status subscription_status,
  subscription_started_at TIMESTAMPTZ,
  subscription_ends_at TIMESTAMPTZ,
  
  -- Stats
  member_count INTEGER DEFAULT 0,
  post_count INTEGER DEFAULT 0,
  
  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX surva_cell_jurisdiction_idx ON surva_cell(jurisdiction);
CREATE INDEX surva_cell_tier_idx ON surva_cell(tier);
CREATE INDEX surva_cell_slug_idx ON surva_cell(slug);
CREATE INDEX surva_cell_location_idx ON surva_cell USING GIST(location);

-- Task 8: Surva cell member table
CREATE TABLE surva_cell_member (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  surva_cell_id UUID NOT NULL REFERENCES surva_cell(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES profile(id) ON DELETE CASCADE,
  
  -- Role
  role TEXT DEFAULT 'member', -- member, moderator, admin, owner
  permissions JSONB,
  
  -- Status
  status TEXT DEFAULT 'active', -- active, banned, left
  
  -- Timestamps
  joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  left_at TIMESTAMPTZ,
  
  UNIQUE(surva_cell_id, profile_id)
);

CREATE INDEX surva_cell_member_cell_idx ON surva_cell_member(surva_cell_id);
CREATE INDEX surva_cell_member_profile_idx ON surva_cell_member(profile_id);
CREATE INDEX surva_cell_member_role_idx ON surva_cell_member(role);

-- Group Join Applications
CREATE TABLE group_join_application (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  surva_cell_id UUID NOT NULL REFERENCES surva_cell(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES profile(id) ON DELETE CASCADE,
  
  -- Application
  status application_status DEFAULT 'pending',
  answers JSONB, -- Custom question answers
  files JSONB, -- Uploaded files
  
  -- Review
  reviewed_by UUID REFERENCES profile(id),
  reviewed_at TIMESTAMPTZ,
  rejection_reason TEXT,
  admin_notes TEXT,
  
  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  
  UNIQUE(surva_cell_id, profile_id, created_at)
);

CREATE INDEX group_join_app_cell_idx ON group_join_application(surva_cell_id);
CREATE INDEX group_join_app_profile_idx ON group_join_application(profile_id);
CREATE INDEX group_join_app_status_idx ON group_join_application(status);

-- Hansha validators
CREATE TABLE hansha_validator (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES profile(id) ON DELETE CASCADE,
  domain TEXT NOT NULL,
  jurisdiction TEXT NOT NULL,
  verified_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(profile_id, domain, jurisdiction)
);

CREATE INDEX hansha_validator_profile_idx ON hansha_validator(profile_id);

-- Star validators (authorities)
CREATE TABLE star_validator (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES profile(id) ON DELETE CASCADE,
  domain TEXT NOT NULL,
  jurisdiction TEXT NOT NULL,
  verified_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(profile_id, domain, jurisdiction)
);

CREATE INDEX star_validator_profile_idx ON star_validator(profile_id);

-- ============================================
-- ISSUES (EVIDENCE OBJECTS - EO)
-- ============================================

-- Task 9: EO (Issues) table
CREATE TABLE eo (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hash TEXT UNIQUE NOT NULL,
  
  -- Creator
  created_by UUID NOT NULL REFERENCES profile(id),
  surva_cell_id UUID REFERENCES surva_cell(id),
  
  -- Classification
  category eo_category NOT NULL,
  severity eo_severity NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  
  -- Location
  location GEOGRAPHY(POINT, 4326),
  location_bucket TEXT NOT NULL,
  address TEXT,
  
  -- Time
  time_bucket TEXT NOT NULL,
  occurred_at TIMESTAMPTZ,
  
  -- Evidence
  evidence_root TEXT,
  
  -- Status
  status eo_status NOT NULL DEFAULT 'open',
  
  -- Audit
  audit_head_hash TEXT,
  
  -- Counts
  confirmation_count INTEGER DEFAULT 0,
  dispute_count INTEGER DEFAULT 0,
  
  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX eo_location_idx ON eo USING GIST(location);
CREATE INDEX eo_loc_bucket_idx ON eo(location_bucket);
CREATE INDEX eo_status_idx ON eo(status);
CREATE INDEX eo_cat_idx ON eo(category);
CREATE INDEX eo_time_bucket_idx ON eo(time_bucket);
CREATE INDEX eo_created_by_idx ON eo(created_by);
CREATE INDEX eo_cell_idx ON eo(surva_cell_id);

-- Task 10: EO confirmation table
CREATE TABLE eo_confirmation (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  eo_id UUID NOT NULL REFERENCES eo(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES profile(id),
  value BOOLEAN NOT NULL,
  comment TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(eo_id, profile_id)
);

CREATE INDEX eo_confirmation_eo_idx ON eo_confirmation(eo_id);
CREATE INDEX eo_confirmation_profile_idx ON eo_confirmation(profile_id);

-- Task 11: EO evidence table
CREATE TABLE eo_evidence (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  eo_id UUID NOT NULL REFERENCES eo(id) ON DELETE CASCADE,
  media_hash TEXT NOT NULL,
  media_type TEXT NOT NULL,
  storage_url TEXT NOT NULL,
  thumbnail_url TEXT,
  file_size BIGINT,
  created_by UUID NOT NULL REFERENCES profile(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (eo_id, media_hash)
);

CREATE INDEX eo_evidence_eo_idx ON eo_evidence(eo_id);

-- Duplicate mapping (soft merge graph)
CREATE TABLE eo_duplicate (
  parent_eo_id UUID NOT NULL REFERENCES eo(id) ON DELETE CASCADE,
  child_eo_id UUID NOT NULL REFERENCES eo(id) ON DELETE CASCADE,
  PRIMARY KEY (parent_eo_id, child_eo_id)
);

-- Validation votes/actions (SURVA/Hansha/Star)
CREATE TABLE validation_action_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  eo_id UUID NOT NULL REFERENCES eo(id) ON DELETE CASCADE,
  actor_profile_id UUID NOT NULL REFERENCES profile(id),
  actor_role validator_role NOT NULL,
  action validation_action NOT NULL,
  checklist_json JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX val_action_eo_idx ON validation_action_log(eo_id);
CREATE INDEX val_action_actor_idx ON validation_action_log(actor_profile_id);

-- Dristi publication (projection)
CREATE TABLE dristi_publication (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  eo_id UUID NOT NULL REFERENCES eo(id) ON DELETE CASCADE,
  status TEXT NOT NULL,
  published_at TIMESTAMPTZ,
  UNIQUE (eo_id)
);

-- ============================================
-- GROUP POSTS & DISCUSSIONS
-- ============================================

-- Task 12: Group post table
CREATE TABLE group_post (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  surva_cell_id UUID NOT NULL REFERENCES surva_cell(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES profile(id),
  
  -- Content
  content TEXT NOT NULL,
  media_urls JSONB,
  
  -- Type
  post_type TEXT DEFAULT 'discussion', -- discussion, announcement, poll
  
  -- Status
  status TEXT DEFAULT 'pending', -- pending, approved, rejected
  approved_by UUID REFERENCES profile(id),
  approved_at TIMESTAMPTZ,
  
  -- Engagement
  like_count INTEGER DEFAULT 0,
  comment_count INTEGER DEFAULT 0,
  share_count INTEGER DEFAULT 0,
  
  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX group_post_cell_idx ON group_post(surva_cell_id);
CREATE INDEX group_post_profile_idx ON group_post(profile_id);
CREATE INDEX group_post_status_idx ON group_post(status);
CREATE INDEX group_post_created_idx ON group_post(created_at DESC);

-- Post Comments
CREATE TABLE post_comment (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES group_post(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES profile(id),
  parent_comment_id UUID REFERENCES post_comment(id),
  
  content TEXT NOT NULL,
  
  -- Engagement
  like_count INTEGER DEFAULT 0,
  
  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX post_comment_post_idx ON post_comment(post_id);
CREATE INDEX post_comment_profile_idx ON post_comment(profile_id);
CREATE INDEX post_comment_parent_idx ON post_comment(parent_comment_id);

-- ============================================
-- MARKETPLACE
-- ============================================

-- Task 14: Marketplace listing table
CREATE TABLE marketplace_listing (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Seller
  profile_id UUID NOT NULL REFERENCES profile(id),
  surva_cell_id UUID REFERENCES surva_cell(id),
  
  -- Listing Details
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  listing_type listing_type NOT NULL,
  category TEXT NOT NULL,
  tags TEXT[],
  
  -- Pricing
  pricing_type pricing_type NOT NULL,
  price DECIMAL(12,2),
  currency TEXT DEFAULT 'USD',
  
  -- Auction (if applicable)
  starting_bid DECIMAL(12,2),
  current_bid DECIMAL(12,2),
  auction_ends_at TIMESTAMPTZ,
  
  -- Media
  images JSONB,
  videos JSONB,
  
  -- Location
  location GEOGRAPHY(POINT, 4326),
  address TEXT,
  
  -- Status
  status listing_status DEFAULT 'draft',
  
  -- Features
  is_promoted BOOLEAN DEFAULT false,
  promoted_until TIMESTAMPTZ,
  
  -- Stats
  view_count INTEGER DEFAULT 0,
  favorite_count INTEGER DEFAULT 0,
  
  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ
);

CREATE INDEX marketplace_listing_profile_idx ON marketplace_listing(profile_id);
CREATE INDEX marketplace_listing_cell_idx ON marketplace_listing(surva_cell_id);
CREATE INDEX marketplace_listing_status_idx ON marketplace_listing(status);
CREATE INDEX marketplace_listing_type_idx ON marketplace_listing(listing_type);
CREATE INDEX marketplace_listing_location_idx ON marketplace_listing USING GIST(location);
CREATE INDEX marketplace_listing_created_idx ON marketplace_listing(created_at DESC);

-- Task 15: Marketplace bid table
CREATE TABLE marketplace_bid (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL REFERENCES marketplace_listing(id) ON DELETE CASCADE,
  bidder_id UUID NOT NULL REFERENCES profile(id),
  
  amount DECIMAL(12,2) NOT NULL,
  message TEXT,
  
  status TEXT DEFAULT 'pending', -- pending, accepted, rejected, outbid
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX marketplace_bid_listing_idx ON marketplace_bid(listing_id);
CREATE INDEX marketplace_bid_bidder_idx ON marketplace_bid(bidder_id);
CREATE INDEX marketplace_bid_created_idx ON marketplace_bid(created_at DESC);

-- Task 16: Marketplace transaction table
CREATE TABLE marketplace_transaction (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Parties
  listing_id UUID NOT NULL REFERENCES marketplace_listing(id),
  seller_id UUID NOT NULL REFERENCES profile(id),
  buyer_id UUID NOT NULL REFERENCES profile(id),
  
  -- Transaction Details
  amount DECIMAL(12,2) NOT NULL,
  currency TEXT DEFAULT 'USD',
  platform_fee DECIMAL(12,2),
  seller_payout DECIMAL(12,2),
  
  -- Payment
  stripe_payment_intent_id TEXT,
  stripe_charge_id TEXT,
  
  -- Status
  status transaction_status DEFAULT 'pending',
  
  -- Escrow
  escrow_released_at TIMESTAMPTZ,
  
  -- Delivery
  delivery_address JSONB,
  tracking_number TEXT,
  
  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ
);

CREATE INDEX marketplace_txn_listing_idx ON marketplace_transaction(listing_id);
CREATE INDEX marketplace_txn_seller_idx ON marketplace_transaction(seller_id);
CREATE INDEX marketplace_txn_buyer_idx ON marketplace_transaction(buyer_id);
CREATE INDEX marketplace_txn_status_idx ON marketplace_transaction(status);

-- Task 17: Marketplace rating table
CREATE TABLE marketplace_rating (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_id UUID NOT NULL REFERENCES marketplace_transaction(id),
  
  -- Rater
  rater_id UUID NOT NULL REFERENCES profile(id),
  rated_id UUID NOT NULL REFERENCES profile(id),
  
  -- Rating
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  review TEXT,
  
  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  
  UNIQUE(transaction_id, rater_id)
);

CREATE INDEX marketplace_rating_txn_idx ON marketplace_rating(transaction_id);
CREATE INDEX marketplace_rating_rated_idx ON marketplace_rating(rated_id);

-- ============================================
-- INMAIL (MESSAGING)
-- ============================================

-- Task 18: InMail thread table
CREATE TABLE inmail_thread (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Participants
  participant_ids UUID[] NOT NULL,
  
  -- Context
  eo_id UUID REFERENCES eo(id) ON DELETE CASCADE,
  listing_id UUID REFERENCES marketplace_listing(id),
  
  -- Thread Info
  subject TEXT,
  
  -- Status
  is_archived BOOLEAN DEFAULT false,
  
  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_message_at TIMESTAMPTZ
);

CREATE INDEX inmail_thread_eo_idx ON inmail_thread(eo_id);
CREATE INDEX inmail_thread_listing_idx ON inmail_thread(listing_id);
CREATE INDEX inmail_thread_participants_idx ON inmail_thread USING GIN(participant_ids);

-- Task 19: InMail message table
CREATE TABLE inmail_message (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  thread_id UUID NOT NULL REFERENCES inmail_thread(id) ON DELETE CASCADE,
  
  -- Sender
  sender_profile_id UUID NOT NULL REFERENCES profile(id),
  sender_role validator_role,
  
  -- Content
  message_type message_type DEFAULT 'text',
  message_hash TEXT NOT NULL,
  content TEXT,
  storage_url TEXT,
  
  -- Payment Request (if applicable)
  payment_amount DECIMAL(12,2),
  payment_currency TEXT,
  payment_reason TEXT,
  
  -- Status
  is_read BOOLEAN DEFAULT false,
  read_at TIMESTAMPTZ,
  
  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX inmail_msg_thread_idx ON inmail_message(thread_id);
CREATE INDEX inmail_msg_sender_idx ON inmail_message(sender_profile_id);
CREATE INDEX inmail_msg_created_idx ON inmail_message(created_at DESC);

-- Task 20: InMail permission table
CREATE TABLE inmail_permission (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES profile(id) ON DELETE CASCADE,
  
  -- Default Permission
  default_permission inmail_permission_type DEFAULT 'free',
  
  -- Payment Settings
  message_price DECIMAL(10,2),
  currency TEXT DEFAULT 'USD',
  
  -- Whitelist/Blacklist
  allowed_profiles UUID[],
  blocked_profiles UUID[],
  
  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  
  UNIQUE(profile_id)
);

CREATE INDEX inmail_permission_profile_idx ON inmail_permission(profile_id);

-- ============================================
-- EVENTS
-- ============================================

CREATE TABLE event (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  surva_cell_id UUID NOT NULL REFERENCES surva_cell(id) ON DELETE CASCADE,
  
  -- Creator
  created_by UUID NOT NULL REFERENCES profile(id),
  
  -- Event Details
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  event_type event_type NOT NULL,
  category TEXT,
  tags TEXT[],
  
  -- Media
  cover_image_url TEXT,
  images JSONB,
  
  -- Location
  location_type TEXT NOT NULL, -- physical, virtual, hybrid
  location GEOGRAPHY(POINT, 4326),
  address TEXT,
  virtual_link TEXT,
  
  -- Time
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  timezone TEXT,
  is_recurring BOOLEAN DEFAULT false,
  recurrence_rule TEXT,
  
  -- Capacity
  max_attendees INTEGER,
  current_attendees INTEGER DEFAULT 0,
  waitlist_enabled BOOLEAN DEFAULT false,
  
  -- Visibility
  visibility TEXT DEFAULT 'public', -- public, private, members_only
  
  -- Registration
  requires_registration BOOLEAN DEFAULT true,
  registration_fields JSONB,
  registration_deadline TIMESTAMPTZ,
  
  -- Status & Approval
  status event_status DEFAULT 'draft',
  approved_by UUID REFERENCES profile(id),
  approved_at TIMESTAMPTZ,
  rejection_reason TEXT,
  
  -- Cryptographic Signature (for approved events)
  approval_signature TEXT,
  
  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  published_at TIMESTAMPTZ,
  canceled_at TIMESTAMPTZ
);

CREATE INDEX event_cell_idx ON event(surva_cell_id);
CREATE INDEX event_creator_idx ON event(created_by);
CREATE INDEX event_status_idx ON event(status);
CREATE INDEX event_starts_idx ON event(starts_at);
CREATE INDEX event_location_idx ON event USING GIST(location);

-- Event RSVPs
CREATE TABLE event_rsvp (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES event(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES profile(id),
  
  status rsvp_status NOT NULL,
  registration_data JSONB,
  
  -- Check-in
  checked_in BOOLEAN DEFAULT false,
  checked_in_at TIMESTAMPTZ,
  
  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  
  UNIQUE(event_id, profile_id)
);

CREATE INDEX event_rsvp_event_idx ON event_rsvp(event_id);
CREATE INDEX event_rsvp_profile_idx ON event_rsvp(profile_id);
CREATE INDEX event_rsvp_status_idx ON event_rsvp(status);

-- ============================================
-- NOTIFICATIONS
-- ============================================

-- Task 13: Notification table
CREATE TABLE notification (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES profile(id) ON DELETE CASCADE,
  
  -- Notification Details
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  
  -- Context
  related_id UUID,
  related_type TEXT,
  
  -- Action
  action_url TEXT,
  
  -- Status
  is_read BOOLEAN DEFAULT false,
  read_at TIMESTAMPTZ,
  
  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX notification_profile_idx ON notification(profile_id);
CREATE INDEX notification_read_idx ON notification(is_read);
CREATE INDEX notification_created_idx ON notification(created_at DESC);

-- ============================================
-- MEDIA & UPLOADS
-- ============================================

CREATE TABLE media_upload (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES profile(id),
  
  -- File Details
  file_name TEXT NOT NULL,
  file_type TEXT NOT NULL,
  file_size BIGINT NOT NULL,
  mime_type TEXT NOT NULL,
  
  -- Storage
  storage_url TEXT NOT NULL,
  thumbnail_url TEXT,
  
  -- Hash
  file_hash TEXT NOT NULL,
  
  -- Context
  related_type TEXT,
  related_id UUID,
  
  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX media_upload_profile_idx ON media_upload(profile_id);
CREATE INDEX media_upload_hash_idx ON media_upload(file_hash);

-- ============================================
-- BUSINESS SUBSCRIPTIONS
-- ============================================

CREATE TABLE subscription (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  surva_cell_id UUID NOT NULL REFERENCES surva_cell(id) ON DELETE CASCADE,
  
  -- Stripe
  stripe_subscription_id TEXT UNIQUE,
  stripe_customer_id TEXT,
  
  -- Plan
  plan_name TEXT NOT NULL,
  plan_price DECIMAL(10,2) NOT NULL,
  currency TEXT DEFAULT 'USD',
  billing_interval TEXT DEFAULT 'monthly', -- monthly, yearly
  
  -- Status
  status subscription_status DEFAULT 'trial',
  
  -- Dates
  trial_ends_at TIMESTAMPTZ,
  current_period_start TIMESTAMPTZ,
  current_period_end TIMESTAMPTZ,
  canceled_at TIMESTAMPTZ,
  
  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX subscription_cell_idx ON subscription(surva_cell_id);
CREATE INDEX subscription_stripe_idx ON subscription(stripe_subscription_id);
CREATE INDEX subscription_status_idx ON subscription(status);

-- Subscription Invoices
CREATE TABLE subscription_invoice (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subscription_id UUID NOT NULL REFERENCES subscription(id) ON DELETE CASCADE,
  
  -- Stripe
  stripe_invoice_id TEXT UNIQUE,
  
  -- Invoice Details
  amount DECIMAL(10,2) NOT NULL,
  currency TEXT DEFAULT 'USD',
  
  -- Status
  status payment_status DEFAULT 'pending',
  
  -- Dates
  invoice_date TIMESTAMPTZ NOT NULL,
  due_date TIMESTAMPTZ,
  paid_at TIMESTAMPTZ,
  
  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX subscription_invoice_sub_idx ON subscription_invoice(subscription_id);
CREATE INDEX subscription_invoice_stripe_idx ON subscription_invoice(stripe_invoice_id);

-- ============================================
-- CRYPTOGRAPHIC AUDIT TRAIL
-- ============================================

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
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX event_log_eo_idx ON event_log(eo_id);
CREATE INDEX event_log_prev_idx ON event_log(prev_event_hash);
CREATE INDEX event_log_time_idx ON event_log(created_at);

-- Checkpoints (Merkle roots)
CREATE TABLE checkpoint (
  id BIGSERIAL PRIMARY KEY,
  window_start TIMESTAMPTZ NOT NULL,
  window_end TIMESTAMPTZ NOT NULL,
  merkle_root TEXT NOT NULL,
  witnesses JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX checkpoint_time_idx ON checkpoint(window_start, window_end);

-- ============================================
-- FUNCTIONS & TRIGGERS
-- ============================================

-- Update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at trigger to relevant tables
CREATE TRIGGER update_profile_updated_at BEFORE UPDATE ON profile
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_surva_cell_updated_at BEFORE UPDATE ON surva_cell
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_eo_updated_at BEFORE UPDATE ON eo
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_group_post_updated_at BEFORE UPDATE ON group_post
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_marketplace_listing_updated_at BEFORE UPDATE ON marketplace_listing
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_marketplace_transaction_updated_at BEFORE UPDATE ON marketplace_transaction
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_inmail_thread_updated_at BEFORE UPDATE ON inmail_thread
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_event_updated_at BEFORE UPDATE ON event
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- INITIAL DATA
-- ============================================

-- Insert verification level configurations
INSERT INTO verification_level_config (level, name, description, requirements) VALUES
  ('unverified', 'Unverified', 'Default level for new users', '{}'),
  ('voter', 'Voter', 'Verified voter in jurisdiction', '{"id_document": true, "address_proof": true}'),
  ('council', 'Council', 'Council member or official', '{"id_document": true, "official_letter": true}'),
  ('authority', 'Authority', 'Government authority', '{"id_document": true, "official_credentials": true, "background_check": true}');

-- ============================================
-- PHASE 1A: DATABASE SETUP COMPLETE ✅
-- ============================================
-- Tasks 1-20 Complete:
-- ✅ 1. PostgreSQL 14+ setup
-- ✅ 2. PostGIS extension enabled
-- ✅ 3. Profile table created
-- ✅ 4. Profile_keys table created (Ed25519)
-- ✅ 5. Verification_level table created
-- ✅ 6. Verification_application table created
-- ✅ 7. Surva_cell table created
-- ✅ 8. Surva_cell_member table created
-- ✅ 9. EO (issues) table created
-- ✅ 10. EO_confirmation table created
-- ✅ 11. EO_evidence table created
-- ✅ 12. Group_post table created
-- ✅ 13. Notification table created
-- ✅ 14. Marketplace_listing table created
-- ✅ 15. Marketplace_bid table created
-- ✅ 16. Marketplace_transaction table created
-- ✅ 17. Marketplace_rating table created
-- ✅ 18. InMail_thread table created
-- ✅ 19. InMail_message table created
-- ✅ 20. InMail_permission table created
-- ✅ BONUS: Events, Applications, Subscriptions, Media uploads
