-- Enhanced Database Schema for Community-Owned Marketplace System
-- Revolutionary fraud-proof, community-verified marketplace

-- ============================================
-- ENUMS
-- ============================================

CREATE TYPE listing_type AS ENUM ('product_new', 'product_used', 'service', 'rental');
CREATE TYPE pricing_type AS ENUM ('auction', 'fixed_price', 'negotiable');
CREATE TYPE listing_status AS ENUM ('active', 'sold', 'expired', 'cancelled');
CREATE TYPE approval_status AS ENUM ('pending', 'approved', 'rejected', 'expired');
CREATE TYPE bid_status AS ENUM ('pending', 'accepted', 'rejected', 'outbid', 'expired');
CREATE TYPE transaction_status AS ENUM ('pending', 'processing', 'completed', 'failed', 'refunded');
CREATE TYPE booking_status AS ENUM ('pending', 'confirmed', 'cancelled', 'completed');
CREATE TYPE product_condition AS ENUM ('new', 'like_new', 'good', 'fair', 'poor');
CREATE TYPE rental_period AS ENUM ('hourly', 'daily', 'weekly', 'monthly');

-- ============================================
-- CORE TABLES
-- ============================================

-- Marketplace categories
CREATE TABLE marketplace_category (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  icon TEXT,
  parent_category_id UUID REFERENCES marketplace_category(id),
  display_order INTEGER DEFAULT 0,
  
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX marketplace_category_parent_idx ON marketplace_category(parent_category_id);

-- Marketplace listings
CREATE TABLE marketplace_listing (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_profile_id UUID NOT NULL REFERENCES profile(id) ON DELETE CASCADE,
  
  -- Listing details
  title TEXT NOT NULL CHECK (char_length(title) BETWEEN 10 AND 200),
  description TEXT NOT NULL CHECK (char_length(description) BETWEEN 50 AND 5000),
  category_id UUID REFERENCES marketplace_category(id),
  
  -- Type and pricing
  listing_type listing_type NOT NULL,
  pricing_type pricing_type NOT NULL,
  
  starting_price DECIMAL(10, 2) CHECK (starting_price >= 0),
  fixed_price DECIMAL(10, 2) CHECK (fixed_price >= 0),
  current_bid DECIMAL(10, 2) CHECK (current_bid >= 0),
  
  -- Product specifics
  condition product_condition,
  quantity INTEGER DEFAULT 1 CHECK (quantity > 0),
  brand TEXT,
  model TEXT,
  
  -- Service specifics
  service_duration INTEGER CHECK (service_duration > 0),  -- minutes
  booking_enabled BOOLEAN DEFAULT false,
  
  -- Rental specifics
  rental_period rental_period,
  rental_deposit DECIMAL(10, 2),
  
  -- Approval workflow
  designated_surva_cell_id UUID NOT NULL REFERENCES surva_cell(id),
  approval_status approval_status DEFAULT 'pending',
  approved_by UUID REFERENCES profile(id),
  approved_at timestamptz,
  rejection_reason TEXT,
  
  -- Location
  location_bucket TEXT NOT NULL,
  gps_coordinates POINT,
  pickup_available BOOLEAN DEFAULT true,
  delivery_available BOOLEAN DEFAULT false,
  delivery_radius INTEGER,  -- km
  
  -- Status
  status listing_status DEFAULT 'active',
  
  -- Bidding
  bid_end_time timestamptz,
  winning_bid_id UUID,
  
  -- Metadata
  view_count INTEGER DEFAULT 0,
  bid_count INTEGER DEFAULT 0,
  favorite_count INTEGER DEFAULT 0,
  
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz,
  
  -- Constraints
  CHECK (
    (pricing_type = 'auction' AND starting_price IS NOT NULL AND bid_end_time IS NOT NULL) OR
    (pricing_type = 'fixed_price' AND fixed_price IS NOT NULL) OR
    pricing_type = 'negotiable'
  ),
  CHECK (
    (listing_type IN ('product_new', 'product_used') AND condition IS NOT NULL) OR
    (listing_type = 'service' AND service_duration IS NOT NULL) OR
    (listing_type = 'rental' AND rental_period IS NOT NULL)
  )
);

CREATE INDEX marketplace_listing_seller_idx ON marketplace_listing(seller_profile_id);
CREATE INDEX marketplace_listing_category_idx ON marketplace_listing(category_id);
CREATE INDEX marketplace_listing_status_idx ON marketplace_listing(status, approval_status);
CREATE INDEX marketplace_listing_location_idx ON marketplace_listing(location_bucket);
CREATE INDEX marketplace_listing_created_idx ON marketplace_listing(created_at DESC);

-- Marketplace images
CREATE TABLE marketplace_image (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL REFERENCES marketplace_listing(id) ON DELETE CASCADE,
  
  image_hash TEXT NOT NULL,
  image_url TEXT NOT NULL,
  display_order INTEGER DEFAULT 0,
  is_primary BOOLEAN DEFAULT false,
  
  uploaded_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX marketplace_image_listing_idx ON marketplace_image(listing_id, display_order);

-- Marketplace approval workflow
CREATE TABLE marketplace_approval (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL REFERENCES marketplace_listing(id) ON DELETE CASCADE,
  surva_cell_id UUID NOT NULL REFERENCES surva_cell(id),
  
  reviewer_profile_id UUID REFERENCES profile(id),
  decision TEXT CHECK (decision IN ('approved', 'rejected')),
  review_notes TEXT CHECK (char_length(review_notes) <= 1000),
  
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  
  UNIQUE(listing_id, surva_cell_id)
);

CREATE INDEX marketplace_approval_listing_idx ON marketplace_approval(listing_id);
CREATE INDEX marketplace_approval_cell_idx ON marketplace_approval(surva_cell_id);

-- Marketplace bids
CREATE TABLE marketplace_bid (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL REFERENCES marketplace_listing(id) ON DELETE CASCADE,
  bidder_profile_id UUID NOT NULL REFERENCES profile(id),
  
  bid_amount DECIMAL(10, 2) NOT NULL CHECK (bid_amount > 0),
  message TEXT CHECK (char_length(message) <= 500),
  
  status bid_status DEFAULT 'pending',
  
  accepted_at timestamptz,
  rejected_at timestamptz,
  rejection_reason TEXT,
  
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX marketplace_bid_listing_idx ON marketplace_bid(listing_id, created_at DESC);
CREATE INDEX marketplace_bid_bidder_idx ON marketplace_bid(bidder_profile_id);
CREATE INDEX marketplace_bid_status_idx ON marketplace_bid(status);

-- Marketplace bookings (for services)
CREATE TABLE marketplace_booking (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL REFERENCES marketplace_listing(id) ON DELETE CASCADE,
  buyer_profile_id UUID NOT NULL REFERENCES profile(id),
  
  booking_date DATE NOT NULL,
  booking_time TIME NOT NULL,
  duration INTEGER NOT NULL CHECK (duration > 0),  -- minutes
  
  status booking_status DEFAULT 'pending',
  
  notes TEXT CHECK (char_length(notes) <= 1000),
  
  created_at timestamptz NOT NULL DEFAULT now(),
  confirmed_at timestamptz,
  cancelled_at timestamptz,
  cancellation_reason TEXT,
  
  UNIQUE(listing_id, booking_date, booking_time)
);

CREATE INDEX marketplace_booking_listing_idx ON marketplace_booking(listing_id, booking_date);
CREATE INDEX marketplace_booking_buyer_idx ON marketplace_booking(buyer_profile_id);

-- Marketplace transactions
CREATE TABLE marketplace_transaction (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL REFERENCES marketplace_listing(id),
  bid_id UUID REFERENCES marketplace_bid(id),
  
  seller_profile_id UUID NOT NULL REFERENCES profile(id),
  buyer_profile_id UUID NOT NULL REFERENCES profile(id),
  
  amount DECIMAL(10, 2) NOT NULL CHECK (amount > 0),
  
  -- Payment method
  payment_method TEXT NOT NULL CHECK (
    payment_method IN ('zk_proof', 'stripe', 'escrow', 'cash')
  ),
  
  -- ZK proof details (privacy-preserving)
  zk_proof_hash TEXT,
  commitment TEXT,
  nullifier TEXT,
  
  -- Stripe details
  stripe_payment_intent_id TEXT,
  stripe_charge_id TEXT,
  
  -- Status
  status transaction_status DEFAULT 'pending',
  
  -- Escrow (optional)
  escrow_enabled BOOLEAN DEFAULT false,
  escrow_released BOOLEAN DEFAULT false,
  escrow_released_at timestamptz,
  
  -- Metadata
  created_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  failed_at timestamptz,
  failure_reason TEXT,
  
  UNIQUE(listing_id, buyer_profile_id)
);

CREATE INDEX marketplace_transaction_listing_idx ON marketplace_transaction(listing_id);
CREATE INDEX marketplace_transaction_seller_idx ON marketplace_transaction(seller_profile_id);
CREATE INDEX marketplace_transaction_buyer_idx ON marketplace_transaction(buyer_profile_id);
CREATE INDEX marketplace_transaction_status_idx ON marketplace_transaction(status);

-- Marketplace ratings
CREATE TABLE marketplace_rating (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_id UUID NOT NULL REFERENCES marketplace_transaction(id),
  
  rater_profile_id UUID NOT NULL REFERENCES profile(id),
  rated_profile_id UUID NOT NULL REFERENCES profile(id),
  
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  review TEXT CHECK (char_length(review) <= 1000),
  
  rating_type TEXT NOT NULL CHECK (
    rating_type IN ('seller_to_buyer', 'buyer_to_seller')
  ),
  
  -- Helpful votes
  helpful_count INTEGER DEFAULT 0,
  
  created_at timestamptz NOT NULL DEFAULT now(),
  
  UNIQUE(transaction_id, rater_profile_id)
);

CREATE INDEX marketplace_rating_transaction_idx ON marketplace_rating(transaction_id);
CREATE INDEX marketplace_rating_rated_idx ON marketplace_rating(rated_profile_id, created_at DESC);

-- Seller reputation
CREATE TABLE seller_reputation (
  profile_id UUID PRIMARY KEY REFERENCES profile(id) ON DELETE CASCADE,
  
  -- Sales stats
  total_listings INTEGER DEFAULT 0,
  active_listings INTEGER DEFAULT 0,
  total_sales INTEGER DEFAULT 0,
  successful_sales INTEGER DEFAULT 0,
  cancelled_sales INTEGER DEFAULT 0,
  
  -- Rating stats
  average_rating DECIMAL(3, 2) DEFAULT 0.0 CHECK (average_rating BETWEEN 0 AND 5),
  total_ratings INTEGER DEFAULT 0,
  rating_5_count INTEGER DEFAULT 0,
  rating_4_count INTEGER DEFAULT 0,
  rating_3_count INTEGER DEFAULT 0,
  rating_2_count INTEGER DEFAULT 0,
  rating_1_count INTEGER DEFAULT 0,
  
  -- Performance
  response_time_avg INTEGER,  -- minutes
  completion_rate DECIMAL(5, 2) DEFAULT 0.0,
  
  -- Verification
  verified_seller BOOLEAN DEFAULT false,
  verified_at timestamptz,
  verified_by UUID REFERENCES profile(id),
  
  -- Metadata
  first_sale_at timestamptz,
  last_sale_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Marketplace favorites
CREATE TABLE marketplace_favorite (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL REFERENCES marketplace_listing(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES profile(id) ON DELETE CASCADE,
  
  created_at timestamptz NOT NULL DEFAULT now(),
  
  UNIQUE(listing_id, profile_id)
);

CREATE INDEX marketplace_favorite_profile_idx ON marketplace_favorite(profile_id, created_at DESC);

-- ============================================
-- FUNCTIONS
-- ============================================

-- Function: Check if user can create listing
CREATE OR REPLACE FUNCTION can_create_marketplace_listing(
  p_profile_id UUID
)
RETURNS BOOLEAN AS $$
DECLARE
  v_verification_level TEXT;
  v_reputation_score INTEGER;
BEGIN
  -- Get user verification level
  SELECT verification_level, pm.reputation_score
  INTO v_verification_level, v_reputation_score
  FROM profile p
  LEFT JOIN profile_metadata pm ON p.id = pm.profile_id
  WHERE p.id = p_profile_id;
  
  -- Must be at least voter verified
  IF v_verification_level = 'generic' THEN
    RETURN false;
  END IF;
  
  -- Must have reputation >= 3
  IF v_reputation_score < 3 THEN
    RETURN false;
  END IF;
  
  RETURN true;
END;
$$ LANGUAGE plpgsql;

-- Function: Get marketplace listings for location
CREATE OR REPLACE FUNCTION get_marketplace_listings(
  p_location_bucket TEXT,
  p_category_id UUID DEFAULT NULL,
  p_listing_type listing_type DEFAULT NULL,
  p_limit INTEGER DEFAULT 20,
  p_offset INTEGER DEFAULT 0
)
RETURNS TABLE (
  listing_id UUID,
  title TEXT,
  current_price DECIMAL,
  image_url TEXT,
  seller_name TEXT,
  seller_rating DECIMAL,
  created_at timestamptz
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    ml.id,
    ml.title,
    COALESCE(ml.current_bid, ml.fixed_price, ml.starting_price),
    mi.image_url,
    p.display_name,
    sr.average_rating,
    ml.created_at
  FROM marketplace_listing ml
  JOIN profile p ON ml.seller_profile_id = p.id
  LEFT JOIN seller_reputation sr ON p.id = sr.profile_id
  LEFT JOIN LATERAL (
    SELECT image_url
    FROM marketplace_image
    WHERE listing_id = ml.id
    ORDER BY display_order
    LIMIT 1
  ) mi ON true
  WHERE ml.location_bucket = p_location_bucket
    AND ml.approval_status = 'approved'
    AND ml.status = 'active'
    AND (p_category_id IS NULL OR ml.category_id = p_category_id)
    AND (p_listing_type IS NULL OR ml.listing_type = p_listing_type)
  ORDER BY ml.created_at DESC
  LIMIT p_limit
  OFFSET p_offset;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- TRIGGERS
-- ============================================

-- Trigger: Notify group when listing created
CREATE OR REPLACE FUNCTION notify_group_marketplace_listing()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO group_notification (
    surva_cell_id,
    notification_type,
    title,
    content,
    related_id
  ) VALUES (
    NEW.designated_surva_cell_id,
    'marketplace_approval_needed',
    'New marketplace listing needs approval',
    'User wants to sell: ' || NEW.title,
    NEW.id::TEXT
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER marketplace_listing_notify_trigger
AFTER INSERT ON marketplace_listing
FOR EACH ROW
EXECUTE FUNCTION notify_group_marketplace_listing();

-- Trigger: Create InMail permission when bid accepted
CREATE OR REPLACE FUNCTION create_marketplace_inmail_permission()
RETURNS TRIGGER AS $$
DECLARE
  v_seller_id UUID;
BEGIN
  IF NEW.status = 'accepted' AND OLD.status != 'accepted' THEN
    -- Get seller ID
    SELECT seller_profile_id INTO v_seller_id
    FROM marketplace_listing
    WHERE id = NEW.listing_id;
    
    -- Create bidirectional InMail permissions
    INSERT INTO inmail_permission (
      from_profile_id,
      to_profile_id,
      permission_type,
      eo_id
    ) VALUES
      (NEW.bidder_profile_id, v_seller_id, 'marketplace_transaction', NEW.listing_id),
      (v_seller_id, NEW.bidder_profile_id, 'marketplace_transaction', NEW.listing_id)
    ON CONFLICT DO NOTHING;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER marketplace_bid_inmail_trigger
AFTER UPDATE ON marketplace_bid
FOR EACH ROW
EXECUTE FUNCTION create_marketplace_inmail_permission();

-- Trigger: Update seller reputation on rating
CREATE OR REPLACE FUNCTION update_seller_reputation_on_rating()
RETURNS TRIGGER AS $$
DECLARE
  v_rated_profile_id UUID;
BEGIN
  v_rated_profile_id := NEW.rated_profile_id;
  
  -- Update reputation
  INSERT INTO seller_reputation (profile_id)
  VALUES (v_rated_profile_id)
  ON CONFLICT (profile_id) DO UPDATE SET
    total_ratings = seller_reputation.total_ratings + 1,
    rating_5_count = seller_reputation.rating_5_count + CASE WHEN NEW.rating = 5 THEN 1 ELSE 0 END,
    rating_4_count = seller_reputation.rating_4_count + CASE WHEN NEW.rating = 4 THEN 1 ELSE 0 END,
    rating_3_count = seller_reputation.rating_3_count + CASE WHEN NEW.rating = 3 THEN 1 ELSE 0 END,
    rating_2_count = seller_reputation.rating_2_count + CASE WHEN NEW.rating = 2 THEN 1 ELSE 0 END,
    rating_1_count = seller_reputation.rating_1_count + CASE WHEN NEW.rating = 1 THEN 1 ELSE 0 END,
    average_rating = (
      SELECT AVG(rating)::DECIMAL(3,2)
      FROM marketplace_rating
      WHERE rated_profile_id = v_rated_profile_id
    ),
    updated_at = now();
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER seller_reputation_rating_trigger
AFTER INSERT ON marketplace_rating
FOR EACH ROW
EXECUTE FUNCTION update_seller_reputation_on_rating();

-- Trigger: Update listing stats
CREATE OR REPLACE FUNCTION update_marketplace_listing_stats()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF TG_TABLE_NAME = 'marketplace_bid' THEN
      UPDATE marketplace_listing
      SET bid_count = bid_count + 1,
          current_bid = GREATEST(current_bid, NEW.bid_amount),
          updated_at = now()
      WHERE id = NEW.listing_id;
    ELSIF TG_TABLE_NAME = 'marketplace_favorite' THEN
      UPDATE marketplace_listing
      SET favorite_count = favorite_count + 1
      WHERE id = NEW.listing_id;
    END IF;
  ELSIF TG_OP = 'DELETE' THEN
    IF TG_TABLE_NAME = 'marketplace_favorite' THEN
      UPDATE marketplace_listing
      SET favorite_count = GREATEST(0, favorite_count - 1)
      WHERE id = OLD.listing_id;
    END IF;
  END IF;
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER marketplace_bid_stats_trigger
AFTER INSERT ON marketplace_bid
FOR EACH ROW
EXECUTE FUNCTION update_marketplace_listing_stats();

CREATE TRIGGER marketplace_favorite_stats_trigger
AFTER INSERT OR DELETE ON marketplace_favorite
FOR EACH ROW
EXECUTE FUNCTION update_marketplace_listing_stats();

-- ============================================
-- VIEWS
-- ============================================

-- View: Marketplace listings with details
CREATE VIEW marketplace_listings_view AS
SELECT 
  ml.id,
  ml.title,
  ml.description,
  ml.listing_type,
  ml.pricing_type,
  COALESCE(ml.current_bid, ml.fixed_price, ml.starting_price) as current_price,
  ml.status,
  ml.approval_status,
  ml.location_bucket,
  ml.bid_count,
  ml.favorite_count,
  ml.view_count,
  ml.created_at,
  ml.bid_end_time,
  p.id as seller_id,
  p.display_name as seller_name,
  p.verification_level as seller_verification,
  sr.average_rating as seller_rating,
  sr.total_sales as seller_total_sales,
  mc.name as category_name,
  sc.name as group_name,
  (
    SELECT image_url
    FROM marketplace_image
    WHERE listing_id = ml.id
    ORDER BY display_order
    LIMIT 1
  ) as primary_image
FROM marketplace_listing ml
JOIN profile p ON ml.seller_profile_id = p.id
LEFT JOIN seller_reputation sr ON p.id = sr.profile_id
LEFT JOIN marketplace_category mc ON ml.category_id = mc.id
LEFT JOIN surva_cell sc ON ml.designated_surva_cell_id = sc.id;

-- ============================================
-- SEED DATA
-- ============================================

-- Insert categories
INSERT INTO marketplace_category (name, icon) VALUES
('Electronics', '📱'),
('Furniture', '🛋️'),
('Vehicles', '🚗'),
('Real Estate', '🏠'),
('Services', '🔧'),
('Clothing', '👕'),
('Books', '📚'),
('Sports', '⚽'),
('Home & Garden', '🏡'),
('Other', '📦')
ON CONFLICT DO NOTHING;

-- ============================================
-- COMMENTS
-- ============================================

COMMENT ON TABLE marketplace_listing IS 'Community-verified marketplace listings';
COMMENT ON TABLE marketplace_bid IS 'Auction bids on marketplace listings';
COMMENT ON TABLE marketplace_transaction IS 'Non-custodial payment transactions with ZK proofs';
COMMENT ON TABLE seller_reputation IS 'Seller reputation and rating statistics';
COMMENT ON FUNCTION can_create_marketplace_listing IS 'Check if user meets requirements to create listings';
