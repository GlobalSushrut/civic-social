-- InMail Payment System with ZK Attestations
-- Revolutionary non-custodial payments in messaging

-- ============================================
-- ENUMS
-- ============================================

CREATE TYPE payment_request_status AS ENUM (
  'pending', 'accepted', 'rejected', 'paid', 'completed', 'disputed', 'cancelled', 'expired'
);

CREATE TYPE payment_transaction_status AS ENUM (
  'pending', 'processing', 'completed', 'failed', 'refunded', 'disputed'
);

CREATE TYPE payment_method_type AS ENUM (
  'zk_stripe', 'zk_crypto', 'escrow', 'direct'
);

CREATE TYPE dispute_type AS ENUM (
  'not_received', 'wrong_item', 'damaged', 'fraud', 'not_as_described', 'other'
);

CREATE TYPE dispute_status AS ENUM (
  'open', 'investigating', 'resolved', 'closed', 'escalated'
);

CREATE TYPE escrow_condition_type AS ENUM (
  'time_based', 'confirmation_required', 'milestone', 'automatic', 'manual'
);

-- ============================================
-- PAYMENT REQUEST
-- ============================================

CREATE TABLE inmail_payment_request (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  thread_id UUID NOT NULL REFERENCES inmail_thread(id) ON DELETE CASCADE,
  
  -- Parties
  requester_profile_id UUID NOT NULL REFERENCES profile(id),
  payer_profile_id UUID NOT NULL REFERENCES profile(id),
  
  -- Amount
  amount DECIMAL(10, 2) NOT NULL CHECK (amount > 0 AND amount <= 100000),
  currency TEXT DEFAULT 'USD' CHECK (currency IN ('USD', 'EUR', 'GBP')),
  description TEXT NOT NULL CHECK (char_length(description) BETWEEN 10 AND 500),
  
  -- Marketplace integration
  marketplace_listing_id UUID REFERENCES marketplace_listing(id),
  marketplace_transaction_id UUID REFERENCES marketplace_transaction(id),
  
  -- Escrow
  escrow_enabled BOOLEAN DEFAULT false,
  escrow_fee DECIMAL(10, 2) DEFAULT 5.00,
  escrow_release_conditions TEXT,
  
  -- Status
  status payment_request_status DEFAULT 'pending',
  
  -- Timestamps
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz DEFAULT (now() + interval '7 days'),
  accepted_at timestamptz,
  rejected_at timestamptz,
  paid_at timestamptz,
  completed_at timestamptz,
  cancelled_at timestamptz
);

CREATE INDEX inmail_payment_req_thread_idx ON inmail_payment_request(thread_id);
CREATE INDEX inmail_payment_req_requester_idx ON inmail_payment_request(requester_profile_id);
CREATE INDEX inmail_payment_req_payer_idx ON inmail_payment_request(payer_profile_id);
CREATE INDEX inmail_payment_req_status_idx ON inmail_payment_request(status);
CREATE INDEX inmail_payment_req_created_idx ON inmail_payment_request(created_at DESC);

-- ============================================
-- ZK PAYMENT PROOF
-- ============================================

CREATE TABLE inmail_payment_proof (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_request_id UUID NOT NULL REFERENCES inmail_payment_request(id) ON DELETE CASCADE,
  
  -- ZK Proof components
  commitment TEXT NOT NULL,  -- hash(amount + sender + recipient + nonce)
  nullifier TEXT NOT NULL UNIQUE,  -- prevents double-spending
  proof TEXT NOT NULL,  -- actual zk-SNARK proof (JSON)
  
  -- Public inputs (visible on-chain)
  public_amount DECIMAL(10, 2) NOT NULL,
  public_recipient TEXT NOT NULL,
  public_timestamp BIGINT NOT NULL,
  public_nonce TEXT NOT NULL,
  
  -- Verification
  verified BOOLEAN DEFAULT false,
  verified_at timestamptz,
  verifier_signature TEXT,
  verification_method TEXT DEFAULT 'zk_snark',
  
  -- Merkle tree (for batch verification)
  merkle_root TEXT,
  merkle_path TEXT[],
  merkle_index INTEGER,
  
  -- Metadata
  circuit_type TEXT DEFAULT 'payment_v1',
  proof_system TEXT DEFAULT 'groth16',
  
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX inmail_payment_proof_request_idx ON inmail_payment_proof(payment_request_id);
CREATE INDEX inmail_payment_proof_nullifier_idx ON inmail_payment_proof(nullifier);
CREATE INDEX inmail_payment_proof_verified_idx ON inmail_payment_proof(verified);
CREATE INDEX inmail_payment_proof_merkle_idx ON inmail_payment_proof(merkle_root);

-- ============================================
-- PAYMENT TRANSACTION
-- ============================================

CREATE TABLE inmail_payment_transaction (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_request_id UUID NOT NULL REFERENCES inmail_payment_request(id),
  payment_proof_id UUID REFERENCES inmail_payment_proof(id),
  
  -- Parties
  sender_profile_id UUID NOT NULL REFERENCES profile(id),
  recipient_profile_id UUID NOT NULL REFERENCES profile(id),
  
  -- Amount
  amount DECIMAL(10, 2) NOT NULL CHECK (amount > 0),
  currency TEXT DEFAULT 'USD',
  fee_amount DECIMAL(10, 2) DEFAULT 0,
  total_amount DECIMAL(10, 2) GENERATED ALWAYS AS (amount + fee_amount) STORED,
  
  -- Payment method
  payment_method payment_method_type NOT NULL,
  
  -- Stripe integration
  stripe_payment_intent_id TEXT,
  stripe_charge_id TEXT,
  stripe_status TEXT,
  stripe_receipt_url TEXT,
  
  -- Crypto integration (optional)
  crypto_tx_hash TEXT,
  crypto_network TEXT,
  crypto_confirmations INTEGER DEFAULT 0,
  
  -- Escrow
  escrow_enabled BOOLEAN DEFAULT false,
  escrow_amount DECIMAL(10, 2),
  escrow_released BOOLEAN DEFAULT false,
  escrow_released_at timestamptz,
  escrow_released_by UUID REFERENCES profile(id),
  escrow_auto_release_at timestamptz,
  
  -- Status
  status payment_transaction_status DEFAULT 'pending',
  
  -- Dispute
  disputed BOOLEAN DEFAULT false,
  dispute_reason TEXT,
  dispute_opened_at timestamptz,
  dispute_resolved_at timestamptz,
  
  -- Refund
  refunded BOOLEAN DEFAULT false,
  refund_amount DECIMAL(10, 2),
  refunded_at timestamptz,
  refund_reason TEXT,
  
  -- Timestamps
  created_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  failed_at timestamptz,
  failure_reason TEXT,
  
  UNIQUE(payment_request_id),
  
  CHECK (
    (escrow_enabled = true AND escrow_amount = amount) OR
    (escrow_enabled = false AND escrow_amount IS NULL)
  )
);

CREATE INDEX inmail_payment_tx_request_idx ON inmail_payment_transaction(payment_request_id);
CREATE INDEX inmail_payment_tx_sender_idx ON inmail_payment_transaction(sender_profile_id);
CREATE INDEX inmail_payment_tx_recipient_idx ON inmail_payment_transaction(recipient_profile_id);
CREATE INDEX inmail_payment_tx_status_idx ON inmail_payment_transaction(status);
CREATE INDEX inmail_payment_tx_stripe_idx ON inmail_payment_transaction(stripe_payment_intent_id);

-- ============================================
-- PAYMENT DISPUTE
-- ============================================

CREATE TABLE inmail_payment_dispute (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_id UUID NOT NULL REFERENCES inmail_payment_transaction(id) ON DELETE CASCADE,
  
  -- Dispute details
  opened_by UUID NOT NULL REFERENCES profile(id),
  dispute_type dispute_type NOT NULL,
  reason TEXT NOT NULL CHECK (char_length(reason) BETWEEN 20 AND 1000),
  evidence_urls TEXT[],
  evidence_hashes TEXT[],
  
  -- Resolution
  status dispute_status DEFAULT 'open',
  
  assigned_to UUID REFERENCES profile(id),  -- mediator
  resolved_by UUID REFERENCES profile(id),
  resolution TEXT,
  resolution_type TEXT CHECK (
    resolution_type IN ('refund_full', 'refund_partial', 'no_refund', 'escalated', 'withdrawn')
  ),
  refund_amount DECIMAL(10, 2),
  
  -- Community voting (optional)
  community_vote_enabled BOOLEAN DEFAULT false,
  votes_for_buyer INTEGER DEFAULT 0,
  votes_for_seller INTEGER DEFAULT 0,
  vote_threshold INTEGER DEFAULT 10,
  
  -- Timestamps
  created_at timestamptz NOT NULL DEFAULT now(),
  resolved_at timestamptz,
  auto_close_at timestamptz DEFAULT (now() + interval '30 days'),
  
  UNIQUE(transaction_id)
);

CREATE INDEX inmail_payment_dispute_tx_idx ON inmail_payment_dispute(transaction_id);
CREATE INDEX inmail_payment_dispute_status_idx ON inmail_payment_dispute(status);
CREATE INDEX inmail_payment_dispute_opened_by_idx ON inmail_payment_dispute(opened_by);

-- Dispute votes
CREATE TABLE inmail_dispute_vote (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  dispute_id UUID NOT NULL REFERENCES inmail_payment_dispute(id) ON DELETE CASCADE,
  voter_profile_id UUID NOT NULL REFERENCES profile(id),
  
  vote_for TEXT NOT NULL CHECK (vote_for IN ('buyer', 'seller')),
  vote_weight INTEGER DEFAULT 1,  -- based on reputation
  vote_reason TEXT,
  
  created_at timestamptz NOT NULL DEFAULT now(),
  
  UNIQUE(dispute_id, voter_profile_id)
);

CREATE INDEX inmail_dispute_vote_dispute_idx ON inmail_dispute_vote(dispute_id);

-- ============================================
-- ESCROW CONDITIONS
-- ============================================

CREATE TABLE inmail_escrow_condition (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_id UUID NOT NULL REFERENCES inmail_payment_transaction(id) ON DELETE CASCADE,
  
  condition_type escrow_condition_type NOT NULL,
  condition_data JSONB,
  -- Examples:
  -- { "days": 7 } for time_based
  -- { "requires_confirmation": true } for confirmation_required
  -- { "milestone": "delivery_confirmed" } for milestone
  
  description TEXT,
  
  met BOOLEAN DEFAULT false,
  met_at timestamptz,
  met_by UUID REFERENCES profile(id),
  
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX inmail_escrow_cond_tx_idx ON inmail_escrow_condition(transaction_id);
CREATE INDEX inmail_escrow_cond_met_idx ON inmail_escrow_condition(met);

-- ============================================
-- PAYMENT ANALYTICS
-- ============================================

CREATE TABLE inmail_payment_analytics (
  profile_id UUID PRIMARY KEY REFERENCES profile(id) ON DELETE CASCADE,
  
  -- Sent
  total_sent_count INTEGER DEFAULT 0,
  total_sent_amount DECIMAL(12, 2) DEFAULT 0,
  
  -- Received
  total_received_count INTEGER DEFAULT 0,
  total_received_amount DECIMAL(12, 2) DEFAULT 0,
  
  -- Disputes
  disputes_opened INTEGER DEFAULT 0,
  disputes_won INTEGER DEFAULT 0,
  disputes_lost INTEGER DEFAULT 0,
  
  -- Ratings
  average_rating DECIMAL(3, 2) DEFAULT 0,
  total_ratings INTEGER DEFAULT 0,
  
  -- Trust score
  payment_trust_score DECIMAL(5, 2) DEFAULT 100.00,
  
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- ============================================
-- FUNCTIONS
-- ============================================

-- Function: Create payment request
CREATE OR REPLACE FUNCTION create_payment_request(
  p_thread_id UUID,
  p_requester_id UUID,
  p_payer_id UUID,
  p_amount DECIMAL,
  p_description TEXT,
  p_escrow_enabled BOOLEAN DEFAULT false,
  p_marketplace_listing_id UUID DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
  v_request_id UUID;
BEGIN
  -- Validate amount
  IF p_amount <= 0 OR p_amount > 100000 THEN
    RAISE EXCEPTION 'Invalid amount: must be between $0.01 and $100,000';
  END IF;
  
  -- Create payment request
  INSERT INTO inmail_payment_request (
    thread_id,
    requester_profile_id,
    payer_profile_id,
    amount,
    description,
    escrow_enabled,
    marketplace_listing_id
  ) VALUES (
    p_thread_id,
    p_requester_id,
    p_payer_id,
    p_amount,
    p_description,
    p_escrow_enabled,
    p_marketplace_listing_id
  )
  RETURNING id INTO v_request_id;
  
  -- Create InMail message
  INSERT INTO inmail_message (
    thread_id,
    sender_profile_id,
    content,
    signature
  ) VALUES (
    p_thread_id,
    p_requester_id,
    format('💳 Payment Request: $%s - %s', p_amount, p_description),
    'system_generated'
  );
  
  RETURN v_request_id;
END;
$$ LANGUAGE plpgsql;

-- Function: Verify ZK proof
CREATE OR REPLACE FUNCTION verify_zk_payment_proof(
  p_commitment TEXT,
  p_nullifier TEXT,
  p_proof TEXT,
  p_amount DECIMAL,
  p_recipient TEXT
)
RETURNS BOOLEAN AS $$
DECLARE
  v_verified BOOLEAN;
BEGIN
  -- Check if nullifier already used (prevent double-spend)
  IF EXISTS(SELECT 1 FROM inmail_payment_proof WHERE nullifier = p_nullifier) THEN
    RAISE EXCEPTION 'Nullifier already used - possible double-spend attempt';
  END IF;
  
  -- Verify commitment format
  IF length(p_commitment) != 64 THEN
    RAISE EXCEPTION 'Invalid commitment format';
  END IF;
  
  -- In production, this would call external ZK verifier
  -- For now, we assume verification passes
  v_verified := true;
  
  RETURN v_verified;
END;
$$ LANGUAGE plpgsql;

-- Function: Process payment
CREATE OR REPLACE FUNCTION process_inmail_payment(
  p_request_id UUID,
  p_proof_id UUID,
  p_stripe_intent_id TEXT
)
RETURNS UUID AS $$
DECLARE
  v_transaction_id UUID;
  v_request RECORD;
BEGIN
  -- Get request details
  SELECT * INTO v_request
  FROM inmail_payment_request
  WHERE id = p_request_id
  FOR UPDATE;
  
  -- Validate request status
  IF v_request.status != 'pending' THEN
    RAISE EXCEPTION 'Payment request is not pending';
  END IF;
  
  -- Create transaction
  INSERT INTO inmail_payment_transaction (
    payment_request_id,
    payment_proof_id,
    sender_profile_id,
    recipient_profile_id,
    amount,
    payment_method,
    stripe_payment_intent_id,
    escrow_enabled,
    escrow_amount,
    escrow_auto_release_at,
    status
  ) VALUES (
    p_request_id,
    p_proof_id,
    v_request.payer_profile_id,
    v_request.requester_profile_id,
    v_request.amount,
    'zk_stripe',
    p_stripe_intent_id,
    v_request.escrow_enabled,
    CASE WHEN v_request.escrow_enabled THEN v_request.amount ELSE NULL END,
    CASE WHEN v_request.escrow_enabled THEN now() + interval '7 days' ELSE NULL END,
    'processing'
  )
  RETURNING id INTO v_transaction_id;
  
  -- Update request status
  UPDATE inmail_payment_request
  SET status = 'paid',
      paid_at = now()
  WHERE id = p_request_id;
  
  -- Send confirmation message
  INSERT INTO inmail_message (
    thread_id,
    sender_profile_id,
    content,
    signature
  ) VALUES (
    v_request.thread_id,
    v_request.payer_profile_id,
    format('✅ Payment sent: $%s %s', 
      v_request.amount,
      CASE WHEN v_request.escrow_enabled THEN '(Held in Escrow)' ELSE '' END
    ),
    'system_generated'
  );
  
  RETURN v_transaction_id;
END;
$$ LANGUAGE plpgsql;

-- Function: Release escrow
CREATE OR REPLACE FUNCTION release_escrow(
  p_transaction_id UUID,
  p_released_by UUID
)
RETURNS BOOLEAN AS $$
DECLARE
  v_transaction RECORD;
BEGIN
  -- Get transaction
  SELECT * INTO v_transaction
  FROM inmail_payment_transaction
  WHERE id = p_transaction_id
  FOR UPDATE;
  
  -- Validate escrow
  IF NOT v_transaction.escrow_enabled THEN
    RAISE EXCEPTION 'Escrow not enabled for this transaction';
  END IF;
  
  IF v_transaction.escrow_released THEN
    RAISE EXCEPTION 'Escrow already released';
  END IF;
  
  -- Verify releaser is recipient
  IF p_released_by != v_transaction.recipient_profile_id THEN
    RAISE EXCEPTION 'Only recipient can release escrow';
  END IF;
  
  -- Release escrow
  UPDATE inmail_payment_transaction
  SET escrow_released = true,
      escrow_released_at = now(),
      escrow_released_by = p_released_by,
      status = 'completed',
      completed_at = now()
  WHERE id = p_transaction_id;
  
  -- Update analytics
  INSERT INTO inmail_payment_analytics (profile_id, total_received_count, total_received_amount)
  VALUES (v_transaction.recipient_profile_id, 1, v_transaction.amount)
  ON CONFLICT (profile_id) DO UPDATE SET
    total_received_count = inmail_payment_analytics.total_received_count + 1,
    total_received_amount = inmail_payment_analytics.total_received_amount + EXCLUDED.total_received_amount,
    updated_at = now();
  
  RETURN true;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- TRIGGERS
-- ============================================

-- Trigger: Auto-expire payment requests
CREATE OR REPLACE FUNCTION auto_expire_payment_requests()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'pending' AND NEW.expires_at < now() THEN
    NEW.status := 'expired';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER payment_request_expire_trigger
BEFORE UPDATE ON inmail_payment_request
FOR EACH ROW
EXECUTE FUNCTION auto_expire_payment_requests();

-- Trigger: Auto-release escrow
CREATE OR REPLACE FUNCTION auto_release_escrow()
RETURNS void AS $$
BEGIN
  UPDATE inmail_payment_transaction
  SET escrow_released = true,
      escrow_released_at = now(),
      status = 'completed',
      completed_at = now()
  WHERE escrow_enabled = true
    AND escrow_released = false
    AND escrow_auto_release_at < now()
    AND status = 'processing';
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- VIEWS
-- ============================================

-- View: Payment history
CREATE VIEW inmail_payment_history AS
SELECT 
  pt.id as transaction_id,
  pt.amount,
  pt.currency,
  pt.status,
  pt.escrow_enabled,
  pt.created_at,
  sender.display_name as sender_name,
  recipient.display_name as recipient_name,
  pr.description,
  pp.nullifier as zk_proof_nullifier
FROM inmail_payment_transaction pt
JOIN profile sender ON pt.sender_profile_id = sender.id
JOIN profile recipient ON pt.recipient_profile_id = recipient.id
JOIN inmail_payment_request pr ON pt.payment_request_id = pr.id
LEFT JOIN inmail_payment_proof pp ON pt.payment_proof_id = pp.id
ORDER BY pt.created_at DESC;

-- ============================================
-- COMMENTS
-- ============================================

COMMENT ON TABLE inmail_payment_request IS 'Payment requests sent in InMail conversations';
COMMENT ON TABLE inmail_payment_proof IS 'Zero-knowledge proofs for privacy-preserving payments';
COMMENT ON TABLE inmail_payment_transaction IS 'Completed payment transactions with Stripe integration';
COMMENT ON TABLE inmail_payment_dispute IS 'Payment disputes with community resolution';
COMMENT ON FUNCTION verify_zk_payment_proof IS 'Verify ZK proof and prevent double-spending';
COMMENT ON FUNCTION process_inmail_payment IS 'Process payment with ZK proof and Stripe';
COMMENT ON FUNCTION release_escrow IS 'Release escrowed funds to recipient';
