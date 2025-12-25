-- Commercial Features Database Schema
-- Business Groups, Subscriptions, Marketplace Fees & Revenue Tracking

-- ============================================
-- ENUMS
-- ============================================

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

-- ============================================
-- ENHANCE EXISTING SURVA_CELL TABLE
-- ============================================

-- Add commercial features to existing groups table
ALTER TABLE surva_cell
ADD COLUMN IF NOT EXISTS tier group_tier DEFAULT 'community',
ADD COLUMN IF NOT EXISTS business_type business_group_type,
ADD COLUMN IF NOT EXISTS is_commercial BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS data_privacy_level data_privacy_level DEFAULT 'open_source',
ADD COLUMN IF NOT EXISTS monthly_fee DECIMAL(10, 2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS billing_cycle_start DATE,
ADD COLUMN IF NOT EXISTS billing_cycle_end DATE,
ADD COLUMN IF NOT EXISTS payment_status TEXT DEFAULT 'active',
ADD COLUMN IF NOT EXISTS member_count_for_billing INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS custom_branding JSONB,
ADD COLUMN IF NOT EXISTS api_key TEXT UNIQUE,
ADD COLUMN IF NOT EXISTS api_enabled BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS api_rate_limit INTEGER DEFAULT 1000,
ADD COLUMN IF NOT EXISTS features JSONB DEFAULT '{}';

CREATE INDEX IF NOT EXISTS surva_cell_tier_idx ON surva_cell(tier);
CREATE INDEX IF NOT EXISTS surva_cell_commercial_idx ON surva_cell(is_commercial);
CREATE INDEX IF NOT EXISTS surva_cell_payment_status_idx ON surva_cell(payment_status);

-- ============================================
-- BUSINESS GROUP SUBSCRIPTIONS
-- ============================================

CREATE TABLE business_group_subscription (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  surva_cell_id UUID NOT NULL REFERENCES surva_cell(id) ON DELETE CASCADE,
  
  -- Subscription details
  tier group_tier NOT NULL DEFAULT 'star_business',
  business_type business_group_type NOT NULL,
  
  -- Billing
  monthly_fee DECIMAL(10, 2) NOT NULL,
  member_count INTEGER NOT NULL,
  billing_email TEXT NOT NULL,
  billing_address JSONB,
  tax_id TEXT,
  
  -- Payment (Stripe)
  stripe_customer_id TEXT UNIQUE,
  stripe_subscription_id TEXT UNIQUE,
  stripe_payment_method_id TEXT,
  
  -- Status
  status subscription_status DEFAULT 'trial',
  
  -- Trial period
  trial_start DATE,
  trial_end DATE,
  trial_days INTEGER DEFAULT 14,
  
  -- Billing period
  current_period_start DATE NOT NULL,
  current_period_end DATE NOT NULL,
  
  -- Cancellation
  cancel_at_period_end BOOLEAN DEFAULT false,
  canceled_at timestamptz,
  cancellation_reason TEXT,
  
  -- Features
  features JSONB DEFAULT '{}',
  -- {"api_access": true, "custom_branding": true, "priority_support": true, "advanced_analytics": true}
  
  -- Metadata
  metadata JSONB DEFAULT '{}',
  
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  
  UNIQUE(surva_cell_id)
);

CREATE INDEX business_subscription_cell_idx ON business_group_subscription(surva_cell_id);
CREATE INDEX business_subscription_status_idx ON business_group_subscription(status);
CREATE INDEX business_subscription_period_idx ON business_group_subscription(current_period_end);
CREATE INDEX business_subscription_stripe_customer_idx ON business_group_subscription(stripe_customer_id);

-- ============================================
-- SUBSCRIPTION INVOICES
-- ============================================

CREATE TABLE subscription_invoice (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subscription_id UUID NOT NULL REFERENCES business_group_subscription(id) ON DELETE CASCADE,
  surva_cell_id UUID NOT NULL REFERENCES surva_cell(id),
  
  -- Invoice details
  invoice_number TEXT UNIQUE NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  tax DECIMAL(10, 2) DEFAULT 0,
  discount DECIMAL(10, 2) DEFAULT 0,
  total DECIMAL(10, 2) NOT NULL,
  currency TEXT DEFAULT 'USD',
  
  -- Billing period
  period_start DATE NOT NULL,
  period_end DATE NOT NULL,
  
  -- Payment
  stripe_invoice_id TEXT UNIQUE,
  stripe_charge_id TEXT,
  payment_status payment_status DEFAULT 'pending',
  paid_at timestamptz,
  due_date DATE,
  
  -- Line items
  line_items JSONB NOT NULL,
  -- [{"description": "Star Business Group (50 members)", "quantity": 1, "amount": 25.00}]
  
  -- PDF
  invoice_pdf_url TEXT,
  
  -- Metadata
  notes TEXT,
  metadata JSONB DEFAULT '{}',
  
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX subscription_invoice_sub_idx ON subscription_invoice(subscription_id);
CREATE INDEX subscription_invoice_cell_idx ON subscription_invoice(surva_cell_id);
CREATE INDEX subscription_invoice_status_idx ON subscription_invoice(payment_status);
CREATE INDEX subscription_invoice_number_idx ON subscription_invoice(invoice_number);
CREATE INDEX subscription_invoice_period_idx ON subscription_invoice(period_start, period_end);

-- ============================================
-- MARKETPLACE TRANSACTION FEES
-- ============================================

CREATE TABLE marketplace_transaction_fee (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_id UUID NOT NULL REFERENCES marketplace_transaction(id) ON DELETE CASCADE,
  
  -- Transaction details
  transaction_amount DECIMAL(10, 2) NOT NULL,
  transaction_type TEXT NOT NULL,  -- 'product', 'service', 'rental'
  
  -- Seller info
  seller_profile_id UUID NOT NULL REFERENCES profile(id),
  seller_group_id UUID REFERENCES surva_cell(id),
  seller_group_tier group_tier,
  
  -- Fee calculation
  fee_percentage DECIMAL(5, 2) NOT NULL,
  calculated_fee DECIMAL(10, 2) NOT NULL,
  minimum_fee DECIMAL(10, 2) NOT NULL,
  maximum_fee DECIMAL(10, 2) NOT NULL,
  final_fee_amount DECIMAL(10, 2) NOT NULL,
  
  -- Fee distribution (60/20/10/5/5)
  platform_maintenance DECIMAL(10, 2) NOT NULL,
  open_source_fund DECIMAL(10, 2) NOT NULL,
  community_fund DECIMAL(10, 2) NOT NULL,
  dispute_resolution_fund DECIMAL(10, 2) NOT NULL,
  payment_processing_fee DECIMAL(10, 2) NOT NULL,
  
  -- Payment to platform
  stripe_transfer_id TEXT,
  transferred_to_platform_at timestamptz,
  transfer_status TEXT DEFAULT 'pending',
  
  -- Metadata
  metadata JSONB DEFAULT '{}',
  
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX marketplace_fee_tx_idx ON marketplace_transaction_fee(transaction_id);
CREATE INDEX marketplace_fee_seller_idx ON marketplace_transaction_fee(seller_profile_id);
CREATE INDEX marketplace_fee_group_idx ON marketplace_transaction_fee(seller_group_id);
CREATE INDEX marketplace_fee_created_idx ON marketplace_transaction_fee(created_at DESC);

-- ============================================
-- BUSINESS GROUP ENCRYPTED DATA
-- ============================================

-- ZK proof encrypted data for business groups
CREATE TABLE business_group_encrypted_data (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  surva_cell_id UUID NOT NULL REFERENCES surva_cell(id) ON DELETE CASCADE,
  
  -- Data classification
  data_type TEXT NOT NULL,
  -- 'post', 'listing', 'message', 'analytics', 'member_data'
  entity_id UUID NOT NULL,
  
  -- Encryption
  encrypted_data BYTEA NOT NULL,
  encryption_algorithm TEXT DEFAULT 'AES-256-GCM',
  encryption_key_hash TEXT NOT NULL,
  initialization_vector TEXT NOT NULL,
  
  -- Zero-Knowledge proof
  zk_commitment TEXT NOT NULL,
  zk_nullifier TEXT NOT NULL,
  zk_proof TEXT NOT NULL,
  zk_public_inputs JSONB,
  
  -- Access control
  accessible_by UUID[] DEFAULT '{}',
  access_level TEXT DEFAULT 'group_only',
  
  -- Audit
  encrypted_at timestamptz NOT NULL DEFAULT now(),
  last_accessed_at timestamptz,
  access_count INTEGER DEFAULT 0,
  
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX business_encrypted_data_cell_idx ON business_group_encrypted_data(surva_cell_id);
CREATE INDEX business_encrypted_data_type_idx ON business_group_encrypted_data(data_type);
CREATE INDEX business_encrypted_data_entity_idx ON business_group_encrypted_data(entity_id);

-- ============================================
-- REVENUE ANALYTICS
-- ============================================

CREATE TABLE revenue_analytics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Period
  period_type TEXT NOT NULL,  -- 'daily', 'weekly', 'monthly', 'yearly'
  period_start DATE NOT NULL,
  period_end DATE NOT NULL,
  
  -- Subscription revenue
  subscription_revenue DECIMAL(10, 2) DEFAULT 0,
  active_subscriptions INTEGER DEFAULT 0,
  new_subscriptions INTEGER DEFAULT 0,
  canceled_subscriptions INTEGER DEFAULT 0,
  trial_subscriptions INTEGER DEFAULT 0,
  
  -- Marketplace revenue
  marketplace_fee_revenue DECIMAL(10, 2) DEFAULT 0,
  marketplace_transactions INTEGER DEFAULT 0,
  community_marketplace_fees DECIMAL(10, 2) DEFAULT 0,
  business_marketplace_fees DECIMAL(10, 2) DEFAULT 0,
  
  -- Total revenue
  total_revenue DECIMAL(10, 2) DEFAULT 0,
  
  -- Distribution
  platform_maintenance_fund DECIMAL(10, 2) DEFAULT 0,
  open_source_fund DECIMAL(10, 2) DEFAULT 0,
  community_fund DECIMAL(10, 2) DEFAULT 0,
  dispute_resolution_fund DECIMAL(10, 2) DEFAULT 0,
  payment_processing_costs DECIMAL(10, 2) DEFAULT 0,
  
  -- Metrics
  average_subscription_fee DECIMAL(10, 2) DEFAULT 0,
  average_marketplace_fee DECIMAL(10, 2) DEFAULT 0,
  
  created_at timestamptz NOT NULL DEFAULT now(),
  
  UNIQUE(period_type, period_start, period_end)
);

CREATE INDEX revenue_analytics_period_idx ON revenue_analytics(period_start, period_end);
CREATE INDEX revenue_analytics_type_idx ON revenue_analytics(period_type);

-- ============================================
-- PAYMENT EVENTS LOG
-- ============================================

CREATE TABLE payment_event_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Event details
  event_type TEXT NOT NULL,
  -- 'subscription_created', 'subscription_updated', 'subscription_canceled',
  -- 'invoice_created', 'invoice_paid', 'invoice_failed',
  -- 'marketplace_fee_collected', 'refund_issued'
  
  -- Related entities
  subscription_id UUID REFERENCES business_group_subscription(id),
  invoice_id UUID REFERENCES subscription_invoice(id),
  transaction_fee_id UUID REFERENCES marketplace_transaction_fee(id),
  
  -- Stripe event
  stripe_event_id TEXT,
  stripe_event_type TEXT,
  
  -- Amount
  amount DECIMAL(10, 2),
  currency TEXT DEFAULT 'USD',
  
  -- Status
  status TEXT NOT NULL,
  error_message TEXT,
  
  -- Metadata
  event_data JSONB,
  
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX payment_event_log_type_idx ON payment_event_log(event_type);
CREATE INDEX payment_event_log_sub_idx ON payment_event_log(subscription_id);
CREATE INDEX payment_event_log_stripe_idx ON payment_event_log(stripe_event_id);
CREATE INDEX payment_event_log_created_idx ON payment_event_log(created_at DESC);

-- ============================================
-- FUNCTIONS
-- ============================================

-- Function: Calculate business group monthly fee
CREATE OR REPLACE FUNCTION calculate_business_group_fee(
  p_surva_cell_id UUID
)
RETURNS DECIMAL AS $$
DECLARE
  v_member_count INTEGER;
  v_monthly_fee DECIMAL;
BEGIN
  -- Get current active member count
  SELECT COUNT(*) INTO v_member_count
  FROM surva_cell_member
  WHERE surva_cell_id = p_surva_cell_id
    AND status = 'active';
  
  -- Calculate fee based on volume tiers
  CASE
    WHEN v_member_count <= 50 THEN v_monthly_fee := 10.00;
    WHEN v_member_count <= 100 THEN v_monthly_fee := 25.00;
    WHEN v_member_count <= 250 THEN v_monthly_fee := 50.00;
    WHEN v_member_count <= 500 THEN v_monthly_fee := 75.00;
    ELSE v_monthly_fee := 100.00;
  END CASE;
  
  RETURN v_monthly_fee;
END;
$$ LANGUAGE plpgsql;

-- Function: Calculate marketplace transaction fee
CREATE OR REPLACE FUNCTION calculate_marketplace_fee(
  p_transaction_amount DECIMAL,
  p_seller_group_tier group_tier
)
RETURNS TABLE (
  fee_percentage DECIMAL,
  calculated_fee DECIMAL,
  minimum_fee DECIMAL,
  maximum_fee DECIMAL,
  final_fee_amount DECIMAL,
  platform_maintenance DECIMAL,
  open_source_fund DECIMAL,
  community_fund DECIMAL,
  dispute_resolution_fund DECIMAL,
  payment_processing_fee DECIMAL
) AS $$
DECLARE
  v_fee_pct DECIMAL;
  v_calc_fee DECIMAL;
  v_min_fee DECIMAL;
  v_max_fee DECIMAL;
  v_final_fee DECIMAL;
BEGIN
  -- Determine fee percentage and limits based on tier
  IF p_seller_group_tier = 'star_business' THEN
    v_fee_pct := 5.0;
    v_min_fee := 1.00;
    v_max_fee := 100.00;
  ELSE
    v_fee_pct := 2.0;
    v_min_fee := 0.50;
    v_max_fee := 50.00;
  END IF;
  
  -- Calculate fee
  v_calc_fee := p_transaction_amount * (v_fee_pct / 100);
  
  -- Apply minimum and maximum
  v_final_fee := GREATEST(v_calc_fee, v_min_fee);
  v_final_fee := LEAST(v_final_fee, v_max_fee);
  
  -- Return breakdown (60/20/10/5/5)
  RETURN QUERY SELECT
    v_fee_pct,
    v_calc_fee,
    v_min_fee,
    v_max_fee,
    v_final_fee,
    ROUND(v_final_fee * 0.60, 2),  -- Platform maintenance
    ROUND(v_final_fee * 0.20, 2),  -- Open source fund
    ROUND(v_final_fee * 0.10, 2),  -- Community fund
    ROUND(v_final_fee * 0.05, 2),  -- Dispute resolution
    ROUND(v_final_fee * 0.05, 2);  -- Payment processing
END;
$$ LANGUAGE plpgsql;

-- Function: Create business subscription
CREATE OR REPLACE FUNCTION create_business_subscription(
  p_surva_cell_id UUID,
  p_business_type business_group_type,
  p_billing_email TEXT,
  p_stripe_customer_id TEXT,
  p_stripe_subscription_id TEXT
)
RETURNS UUID AS $$
DECLARE
  v_subscription_id UUID;
  v_member_count INTEGER;
  v_monthly_fee DECIMAL;
BEGIN
  -- Calculate fee based on current members
  v_monthly_fee := calculate_business_group_fee(p_surva_cell_id);
  
  -- Get member count
  SELECT COUNT(*) INTO v_member_count
  FROM surva_cell_member
  WHERE surva_cell_id = p_surva_cell_id
    AND status = 'active';
  
  -- Create subscription
  INSERT INTO business_group_subscription (
    surva_cell_id,
    tier,
    business_type,
    monthly_fee,
    member_count,
    billing_email,
    stripe_customer_id,
    stripe_subscription_id,
    status,
    trial_start,
    trial_end,
    current_period_start,
    current_period_end,
    features
  ) VALUES (
    p_surva_cell_id,
    'star_business',
    p_business_type,
    v_monthly_fee,
    v_member_count,
    p_billing_email,
    p_stripe_customer_id,
    p_stripe_subscription_id,
    'trial',
    CURRENT_DATE,
    CURRENT_DATE + INTERVAL '14 days',
    CURRENT_DATE,
    CURRENT_DATE + INTERVAL '1 month',
    '{"api_access": true, "custom_branding": true, "priority_support": true, "advanced_analytics": true}'::jsonb
  )
  RETURNING id INTO v_subscription_id;
  
  -- Update group to business tier
  UPDATE surva_cell
  SET tier = 'star_business',
      business_type = p_business_type,
      is_commercial = true,
      data_privacy_level = 'zk_private',
      monthly_fee = v_monthly_fee,
      billing_cycle_start = CURRENT_DATE,
      billing_cycle_end = CURRENT_DATE + INTERVAL '1 month',
      payment_status = 'active',
      member_count_for_billing = v_member_count,
      features = '{"api_access": true, "custom_branding": true, "priority_support": true}'::jsonb
  WHERE id = p_surva_cell_id;
  
  -- Log event
  INSERT INTO payment_event_log (event_type, subscription_id, status, event_data)
  VALUES ('subscription_created', v_subscription_id, 'success', 
    jsonb_build_object('monthly_fee', v_monthly_fee, 'member_count', v_member_count));
  
  RETURN v_subscription_id;
END;
$$ LANGUAGE plpgsql;

-- Function: Record marketplace fee
CREATE OR REPLACE FUNCTION record_marketplace_fee(
  p_transaction_id UUID,
  p_transaction_amount DECIMAL,
  p_seller_profile_id UUID,
  p_seller_group_id UUID
)
RETURNS UUID AS $$
DECLARE
  v_fee_id UUID;
  v_seller_tier group_tier;
  v_fee_calc RECORD;
BEGIN
  -- Get seller's group tier
  SELECT tier INTO v_seller_tier
  FROM surva_cell
  WHERE id = p_seller_group_id;
  
  IF v_seller_tier IS NULL THEN
    v_seller_tier := 'community';
  END IF;
  
  -- Calculate fee
  SELECT * INTO v_fee_calc
  FROM calculate_marketplace_fee(p_transaction_amount, v_seller_tier);
  
  -- Record fee
  INSERT INTO marketplace_transaction_fee (
    transaction_id,
    transaction_amount,
    transaction_type,
    seller_profile_id,
    seller_group_id,
    seller_group_tier,
    fee_percentage,
    calculated_fee,
    minimum_fee,
    maximum_fee,
    final_fee_amount,
    platform_maintenance,
    open_source_fund,
    community_fund,
    dispute_resolution_fund,
    payment_processing_fee
  ) VALUES (
    p_transaction_id,
    p_transaction_amount,
    'product',
    p_seller_profile_id,
    p_seller_group_id,
    v_seller_tier,
    v_fee_calc.fee_percentage,
    v_fee_calc.calculated_fee,
    v_fee_calc.minimum_fee,
    v_fee_calc.maximum_fee,
    v_fee_calc.final_fee_amount,
    v_fee_calc.platform_maintenance,
    v_fee_calc.open_source_fund,
    v_fee_calc.community_fund,
    v_fee_calc.dispute_resolution_fund,
    v_fee_calc.payment_processing_fee
  )
  RETURNING id INTO v_fee_id;
  
  -- Log event
  INSERT INTO payment_event_log (event_type, transaction_fee_id, amount, status)
  VALUES ('marketplace_fee_collected', v_fee_id, v_fee_calc.final_fee_amount, 'success');
  
  RETURN v_fee_id;
END;
$$ LANGUAGE plpgsql;

-- Function: Generate invoice
CREATE OR REPLACE FUNCTION generate_subscription_invoice(
  p_subscription_id UUID
)
RETURNS UUID AS $$
DECLARE
  v_invoice_id UUID;
  v_subscription RECORD;
  v_invoice_number TEXT;
BEGIN
  -- Get subscription details
  SELECT * INTO v_subscription
  FROM business_group_subscription
  WHERE id = p_subscription_id;
  
  -- Generate invoice number
  v_invoice_number := 'INV-' || to_char(now(), 'YYYYMMDD') || '-' || 
    substring(gen_random_uuid()::text from 1 for 8);
  
  -- Create invoice
  INSERT INTO subscription_invoice (
    subscription_id,
    surva_cell_id,
    invoice_number,
    amount,
    tax,
    total,
    period_start,
    period_end,
    due_date,
    line_items
  ) VALUES (
    p_subscription_id,
    v_subscription.surva_cell_id,
    v_invoice_number,
    v_subscription.monthly_fee,
    0,
    v_subscription.monthly_fee,
    v_subscription.current_period_start,
    v_subscription.current_period_end,
    v_subscription.current_period_end,
    jsonb_build_array(
      jsonb_build_object(
        'description', 'Star Business Group (' || v_subscription.member_count || ' members)',
        'quantity', 1,
        'amount', v_subscription.monthly_fee
      )
    )
  )
  RETURNING id INTO v_invoice_id;
  
  -- Log event
  INSERT INTO payment_event_log (event_type, invoice_id, amount, status)
  VALUES ('invoice_created', v_invoice_id, v_subscription.monthly_fee, 'success');
  
  RETURN v_invoice_id;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- TRIGGERS
-- ============================================

-- Trigger: Ensure business data privacy
CREATE OR REPLACE FUNCTION ensure_business_data_privacy()
RETURNS TRIGGER AS $$
BEGIN
  -- Check if group is business tier
  IF (SELECT tier FROM surva_cell WHERE id = NEW.surva_cell_id) = 'star_business' THEN
    -- Ensure data privacy level is set correctly
    IF (SELECT data_privacy_level FROM surva_cell WHERE id = NEW.surva_cell_id) != 'zk_private' THEN
      RAISE EXCEPTION 'Business group data must have zk_private privacy level';
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger: Update member count for billing
CREATE OR REPLACE FUNCTION update_member_count_for_billing()
RETURNS TRIGGER AS $$
DECLARE
  v_member_count INTEGER;
  v_new_fee DECIMAL;
BEGIN
  -- Count active members
  SELECT COUNT(*) INTO v_member_count
  FROM surva_cell_member
  WHERE surva_cell_id = NEW.surva_cell_id
    AND status = 'active';
  
  -- Update group
  UPDATE surva_cell
  SET member_count_for_billing = v_member_count
  WHERE id = NEW.surva_cell_id;
  
  -- Update subscription if exists
  UPDATE business_group_subscription
  SET member_count = v_member_count,
      monthly_fee = calculate_business_group_fee(NEW.surva_cell_id)
  WHERE surva_cell_id = NEW.surva_cell_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER member_count_billing_trigger
AFTER INSERT OR UPDATE OR DELETE ON surva_cell_member
FOR EACH ROW
EXECUTE FUNCTION update_member_count_for_billing();

-- ============================================
-- VIEWS
-- ============================================

-- Active subscriptions with details
CREATE VIEW active_business_subscriptions AS
SELECT 
  bgs.id,
  bgs.surva_cell_id,
  sc.name as group_name,
  bgs.business_type,
  bgs.monthly_fee,
  bgs.member_count,
  bgs.status,
  bgs.current_period_start,
  bgs.current_period_end,
  bgs.stripe_customer_id,
  bgs.created_at
FROM business_group_subscription bgs
JOIN surva_cell sc ON bgs.surva_cell_id = sc.id
WHERE bgs.status IN ('trial', 'active')
ORDER BY bgs.created_at DESC;

-- Revenue summary
CREATE VIEW revenue_summary AS
SELECT 
  SUM(CASE WHEN period_type = 'monthly' THEN total_revenue ELSE 0 END) as monthly_revenue,
  SUM(CASE WHEN period_type = 'yearly' THEN total_revenue ELSE 0 END) as yearly_revenue,
  SUM(subscription_revenue) as total_subscription_revenue,
  SUM(marketplace_fee_revenue) as total_marketplace_revenue,
  SUM(open_source_fund) as total_open_source_fund,
  SUM(community_fund) as total_community_fund
FROM revenue_analytics;

-- ============================================
-- COMMENTS
-- ============================================

COMMENT ON TABLE business_group_subscription IS 'Paid subscriptions for Star Business Groups ($10-$100/month)';
COMMENT ON TABLE subscription_invoice IS 'Invoices for business group subscriptions';
COMMENT ON TABLE marketplace_transaction_fee IS 'Platform fees from marketplace transactions (2-5%)';
COMMENT ON TABLE business_group_encrypted_data IS 'ZK proof encrypted data for business groups (never used for analytics)';
COMMENT ON TABLE revenue_analytics IS 'Revenue tracking and distribution';
COMMENT ON FUNCTION calculate_business_group_fee IS 'Calculate monthly fee based on member count';
COMMENT ON FUNCTION calculate_marketplace_fee IS 'Calculate marketplace fee (2% community, 5% business)';
COMMENT ON FUNCTION create_business_subscription IS 'Upgrade group to Star Business tier';
