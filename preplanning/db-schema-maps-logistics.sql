-- Maps & Logistics System Database Schema
-- Complete geographic and delivery infrastructure

-- Enable PostGIS extension for geographic data
CREATE EXTENSION IF NOT EXISTS postgis;

-- ============================================
-- ENUMS
-- ============================================

CREATE TYPE delivery_status AS ENUM (
  'pending', 'confirmed', 'pickup_ready', 'in_transit', 
  'out_for_delivery', 'delivered', 'failed', 'cancelled', 'returned'
);

CREATE TYPE delivery_method AS ENUM (
  'self_pickup', 'seller_delivery', 'courier', 'postal', 'drone'
);

CREATE TYPE location_type AS ENUM (
  'home', 'work', 'pickup_point', 'warehouse', 'other'
);

-- ============================================
-- LOCATION DATA
-- ============================================

-- Core location points
CREATE TABLE location_point (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Coordinates (WGS84)
  latitude DECIMAL(10, 8) NOT NULL CHECK (latitude BETWEEN -90 AND 90),
  longitude DECIMAL(11, 8) NOT NULL CHECK (longitude BETWEEN -180 AND 180),
  coordinates GEOGRAPHY(POINT, 4326),
  
  -- Address components
  address_line1 TEXT,
  address_line2 TEXT,
  city TEXT,
  state TEXT,
  postal_code TEXT,
  country TEXT DEFAULT 'US',
  
  -- Geocoding
  place_id TEXT,  -- External place ID (Google/Mapbox)
  formatted_address TEXT,
  
  -- Metadata
  accuracy_meters DECIMAL(10, 2),
  altitude_meters DECIMAL(10, 2),
  location_type location_type DEFAULT 'other',
  
  -- Verification
  verified BOOLEAN DEFAULT false,
  verified_at timestamptz,
  verified_by UUID REFERENCES profile(id),
  
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX location_point_coords_idx ON location_point USING GIST(coordinates);
CREATE INDEX location_point_city_idx ON location_point(city);
CREATE INDEX location_point_postal_idx ON location_point(postal_code);

-- User saved locations
CREATE TABLE profile_location (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES profile(id) ON DELETE CASCADE,
  location_id UUID NOT NULL REFERENCES location_point(id),
  
  label TEXT,  -- 'Home', 'Work', etc.
  is_primary BOOLEAN DEFAULT false,
  is_public BOOLEAN DEFAULT false,
  
  created_at timestamptz NOT NULL DEFAULT now(),
  
  UNIQUE(profile_id, label)
);

CREATE INDEX profile_location_profile_idx ON profile_location(profile_id);

-- ============================================
-- SURVA JURISDICTION
-- ============================================

-- Geographic boundaries for SURVA groups
CREATE TABLE surva_jurisdiction (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  surva_cell_id UUID NOT NULL REFERENCES surva_cell(id) ON DELETE CASCADE,
  
  -- Boundary polygon (GeoJSON format)
  boundary GEOGRAPHY(POLYGON, 4326) NOT NULL,
  boundary_geojson JSONB,
  
  -- Calculated metrics
  area_sq_km DECIMAL(10, 2),
  perimeter_km DECIMAL(10, 2),
  center_point GEOGRAPHY(POINT, 4326),
  
  -- Administrative divisions
  ward TEXT,
  district TEXT,
  municipality TEXT,
  county TEXT,
  
  -- Population (optional)
  estimated_population INTEGER,
  
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  
  UNIQUE(surva_cell_id)
);

CREATE INDEX surva_jurisdiction_boundary_idx ON surva_jurisdiction USING GIST(boundary);
CREATE INDEX surva_jurisdiction_center_idx ON surva_jurisdiction USING GIST(center_point);
CREATE INDEX surva_jurisdiction_ward_idx ON surva_jurisdiction(ward);

-- ============================================
-- DELIVERY SYSTEM
-- ============================================

-- Marketplace deliveries
CREATE TABLE marketplace_delivery (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_id UUID NOT NULL REFERENCES marketplace_transaction(id) ON DELETE CASCADE,
  
  -- Parties
  seller_profile_id UUID NOT NULL REFERENCES profile(id),
  buyer_profile_id UUID NOT NULL REFERENCES profile(id),
  courier_profile_id UUID REFERENCES profile(id),
  
  -- Locations
  pickup_location_id UUID NOT NULL REFERENCES location_point(id),
  dropoff_location_id UUID NOT NULL REFERENCES location_point(id),
  current_location_id UUID REFERENCES location_point(id),
  
  -- Delivery details
  delivery_method delivery_method NOT NULL,
  status delivery_status DEFAULT 'pending',
  
  -- Route information
  route_distance_km DECIMAL(10, 2),
  route_duration_minutes INTEGER,
  route_polyline TEXT,  -- Encoded polyline
  route_geojson JSONB,
  
  -- Tracking
  tracking_code TEXT UNIQUE NOT NULL,
  tracking_url TEXT,
  
  -- Scheduling
  pickup_window_start timestamptz,
  pickup_window_end timestamptz,
  pickup_scheduled_at timestamptz,
  pickup_actual_at timestamptz,
  
  delivery_window_start timestamptz,
  delivery_window_end timestamptz,
  delivery_scheduled_at timestamptz,
  delivery_actual_at timestamptz,
  
  estimated_arrival timestamptz,
  
  -- Proof of delivery
  pickup_photo_hash TEXT,
  pickup_photo_url TEXT,
  delivery_photo_hash TEXT,
  delivery_photo_url TEXT,
  signature_hash TEXT,
  signature_data TEXT,  -- Base64 encoded signature
  
  -- Contact
  pickup_contact_name TEXT,
  pickup_contact_phone TEXT,
  dropoff_contact_name TEXT,
  dropoff_contact_phone TEXT,
  
  -- Notes
  pickup_notes TEXT,
  delivery_notes TEXT,
  special_instructions TEXT,
  
  -- Cost
  delivery_cost DECIMAL(10, 2),
  delivery_fee DECIMAL(10, 2),
  
  -- Status tracking
  confirmed_at timestamptz,
  in_transit_at timestamptz,
  delivered_at timestamptz,
  failed_at timestamptz,
  cancelled_at timestamptz,
  failure_reason TEXT,
  cancellation_reason TEXT,
  
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  
  UNIQUE(transaction_id)
);

CREATE INDEX marketplace_delivery_tx_idx ON marketplace_delivery(transaction_id);
CREATE INDEX marketplace_delivery_seller_idx ON marketplace_delivery(seller_profile_id);
CREATE INDEX marketplace_delivery_buyer_idx ON marketplace_delivery(buyer_profile_id);
CREATE INDEX marketplace_delivery_courier_idx ON marketplace_delivery(courier_profile_id);
CREATE INDEX marketplace_delivery_status_idx ON marketplace_delivery(status);
CREATE INDEX marketplace_delivery_tracking_idx ON marketplace_delivery(tracking_code);
CREATE INDEX marketplace_delivery_scheduled_idx ON marketplace_delivery(delivery_scheduled_at);

-- Real-time delivery tracking
CREATE TABLE delivery_tracking_update (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  delivery_id UUID NOT NULL REFERENCES marketplace_delivery(id) ON DELETE CASCADE,
  
  -- Location
  location_id UUID REFERENCES location_point(id),
  latitude DECIMAL(10, 8) NOT NULL,
  longitude DECIMAL(11, 8) NOT NULL,
  coordinates GEOGRAPHY(POINT, 4326),
  
  -- Status
  status delivery_status NOT NULL,
  status_message TEXT,
  
  -- Movement data
  speed_kmh DECIMAL(5, 2),
  heading_degrees INTEGER CHECK (heading_degrees BETWEEN 0 AND 359),
  altitude_meters DECIMAL(10, 2),
  
  -- Device info
  battery_percent INTEGER CHECK (battery_percent BETWEEN 0 AND 100),
  signal_strength INTEGER,
  
  -- Accuracy
  accuracy_meters DECIMAL(10, 2),
  
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX delivery_tracking_delivery_idx ON delivery_tracking_update(delivery_id, created_at DESC);
CREATE INDEX delivery_tracking_coords_idx ON delivery_tracking_update USING GIST(coordinates);

-- Pre-calculated routes
CREATE TABLE delivery_route (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  delivery_id UUID NOT NULL REFERENCES marketplace_delivery(id) ON DELETE CASCADE,
  
  -- Route details
  route_polyline TEXT NOT NULL,
  route_geojson JSONB,
  distance_km DECIMAL(10, 2) NOT NULL,
  duration_minutes INTEGER NOT NULL,
  
  -- Waypoints
  waypoints JSONB,
  -- [{"lat": 40.7128, "lng": -74.0060, "type": "pickup", "eta": "2025-01-15T10:30:00Z"}, ...]
  
  -- Traffic
  traffic_level TEXT CHECK (traffic_level IN ('low', 'medium', 'high', 'severe')),
  traffic_delay_minutes INTEGER DEFAULT 0,
  
  -- Alternative routes
  is_primary BOOLEAN DEFAULT true,
  alternative_rank INTEGER,
  
  -- Cost estimation
  estimated_cost DECIMAL(10, 2),
  fuel_cost DECIMAL(10, 2),
  toll_cost DECIMAL(10, 2),
  
  -- Metadata
  calculated_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz,
  
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX delivery_route_delivery_idx ON delivery_route(delivery_id);

-- ============================================
-- ISSUE LOCATION
-- ============================================

-- Add location to existing eo table
ALTER TABLE eo
ADD COLUMN IF NOT EXISTS location_id UUID REFERENCES location_point(id),
ADD COLUMN IF NOT EXISTS location_accuracy_meters DECIMAL(10, 2),
ADD COLUMN IF NOT EXISTS location_verified BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS location_verified_at timestamptz;

CREATE INDEX IF NOT EXISTS eo_location_idx ON eo(location_id);

-- ============================================
-- HEATMAP DATA
-- ============================================

-- Aggregated location data for heatmaps
CREATE MATERIALIZED VIEW issue_heatmap AS
SELECT 
  ST_SnapToGrid(lp.coordinates, 0.01) as grid_point,
  ST_Y(ST_SnapToGrid(lp.coordinates, 0.01)::geometry) as latitude,
  ST_X(ST_SnapToGrid(lp.coordinates, 0.01)::geometry) as longitude,
  COUNT(*) as issue_count,
  COUNT(CASE WHEN e.severity = 'dangerous' THEN 1 END) as dangerous_count,
  COUNT(CASE WHEN e.severity = 'medium' THEN 1 END) as medium_count,
  COUNT(CASE WHEN e.severity = 'low' THEN 1 END) as low_count,
  AVG(CASE 
    WHEN e.severity = 'dangerous' THEN 3
    WHEN e.severity = 'medium' THEN 2
    ELSE 1
  END) as severity_score,
  ARRAY_AGG(DISTINCT e.category) as categories
FROM eo e
JOIN location_point lp ON e.location_id = lp.id
WHERE e.status IN ('open', 'triaged')
  AND e.created_at > now() - interval '30 days'
GROUP BY grid_point;

CREATE INDEX issue_heatmap_grid_idx ON issue_heatmap USING GIST(grid_point);

-- Marketplace activity heatmap
CREATE MATERIALIZED VIEW marketplace_heatmap AS
SELECT 
  ST_SnapToGrid(lp.coordinates, 0.01) as grid_point,
  ST_Y(ST_SnapToGrid(lp.coordinates, 0.01)::geometry) as latitude,
  ST_X(ST_SnapToGrid(lp.coordinates, 0.01)::geometry) as longitude,
  COUNT(*) as transaction_count,
  SUM(mt.amount) as total_value,
  AVG(mt.amount) as avg_value
FROM marketplace_transaction mt
JOIN marketplace_listing ml ON mt.listing_id = ml.id
JOIN location_point lp ON ml.location_id = lp.id
WHERE mt.status = 'completed'
  AND mt.created_at > now() - interval '30 days'
GROUP BY grid_point;

CREATE INDEX marketplace_heatmap_grid_idx ON marketplace_heatmap USING GIST(grid_point);

-- ============================================
-- FUNCTIONS
-- ============================================

-- Function: Find SURVA group by location
CREATE OR REPLACE FUNCTION find_surva_by_location(
  p_latitude DECIMAL,
  p_longitude DECIMAL
)
RETURNS TABLE (
  surva_cell_id UUID,
  surva_name TEXT,
  distance_meters DECIMAL
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    sj.surva_cell_id,
    sc.name,
    ST_Distance(
      sj.boundary,
      ST_SetSRID(ST_MakePoint(p_longitude, p_latitude), 4326)::geography
    ) as distance
  FROM surva_jurisdiction sj
  JOIN surva_cell sc ON sj.surva_cell_id = sc.id
  WHERE ST_Contains(
    sj.boundary,
    ST_SetSRID(ST_MakePoint(p_longitude, p_latitude), 4326)::geography
  )
  ORDER BY distance
  LIMIT 1;
END;
$$ LANGUAGE plpgsql;

-- Function: Find nearby issues
CREATE OR REPLACE FUNCTION find_nearby_issues(
  p_latitude DECIMAL,
  p_longitude DECIMAL,
  p_radius_km DECIMAL DEFAULT 5,
  p_limit INTEGER DEFAULT 50
)
RETURNS TABLE (
  eo_id UUID,
  title TEXT,
  distance_km DECIMAL,
  severity TEXT,
  category TEXT,
  latitude DECIMAL,
  longitude DECIMAL
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    e.id,
    e.title,
    ST_Distance(
      lp.coordinates,
      ST_SetSRID(ST_MakePoint(p_longitude, p_latitude), 4326)::geography
    ) / 1000 as distance,
    e.severity,
    e.category,
    lp.latitude,
    lp.longitude
  FROM eo e
  JOIN location_point lp ON e.location_id = lp.id
  WHERE ST_DWithin(
    lp.coordinates,
    ST_SetSRID(ST_MakePoint(p_longitude, p_latitude), 4326)::geography,
    p_radius_km * 1000
  )
  AND e.status IN ('open', 'triaged')
  ORDER BY distance
  LIMIT p_limit;
END;
$$ LANGUAGE plpgsql;

-- Function: Calculate delivery cost
CREATE OR REPLACE FUNCTION calculate_delivery_cost(
  p_distance_km DECIMAL,
  p_delivery_method delivery_method
)
RETURNS DECIMAL AS $$
DECLARE
  v_base_cost DECIMAL := 5.00;
  v_per_km_cost DECIMAL := 1.50;
  v_total_cost DECIMAL;
BEGIN
  v_total_cost := v_base_cost + (p_distance_km * v_per_km_cost);
  
  -- Method multipliers
  CASE p_delivery_method
    WHEN 'courier' THEN v_total_cost := v_total_cost * 1.5;
    WHEN 'drone' THEN v_total_cost := v_total_cost * 2.0;
    WHEN 'postal' THEN v_total_cost := v_total_cost * 0.8;
    ELSE NULL;
  END CASE;
  
  -- Minimum cost
  v_total_cost := GREATEST(v_total_cost, 5.00);
  
  RETURN ROUND(v_total_cost, 2);
END;
$$ LANGUAGE plpgsql;

-- Function: Generate tracking code
CREATE OR REPLACE FUNCTION generate_tracking_code()
RETURNS TEXT AS $$
DECLARE
  v_code TEXT;
  v_exists BOOLEAN;
BEGIN
  LOOP
    -- Generate 12-character alphanumeric code
    v_code := upper(substring(md5(random()::text) from 1 for 12));
    
    -- Check if exists
    SELECT EXISTS(
      SELECT 1 FROM marketplace_delivery WHERE tracking_code = v_code
    ) INTO v_exists;
    
    EXIT WHEN NOT v_exists;
  END LOOP;
  
  RETURN v_code;
END;
$$ LANGUAGE plpgsql;

-- Function: Update delivery ETA
CREATE OR REPLACE FUNCTION update_delivery_eta(
  p_delivery_id UUID
)
RETURNS timestamptz AS $$
DECLARE
  v_delivery RECORD;
  v_current_location RECORD;
  v_distance_remaining DECIMAL;
  v_avg_speed DECIMAL := 40.0;  -- km/h
  v_new_eta timestamptz;
BEGIN
  -- Get delivery details
  SELECT * INTO v_delivery
  FROM marketplace_delivery
  WHERE id = p_delivery_id;
  
  -- Get current location
  SELECT * INTO v_current_location
  FROM delivery_tracking_update
  WHERE delivery_id = p_delivery_id
  ORDER BY created_at DESC
  LIMIT 1;
  
  -- Calculate remaining distance
  SELECT ST_Distance(
    ST_SetSRID(ST_MakePoint(v_current_location.longitude, v_current_location.latitude), 4326)::geography,
    lp.coordinates
  ) / 1000 INTO v_distance_remaining
  FROM location_point lp
  WHERE lp.id = v_delivery.dropoff_location_id;
  
  -- Calculate ETA
  v_new_eta := now() + (v_distance_remaining / v_avg_speed * interval '1 hour');
  
  -- Update delivery
  UPDATE marketplace_delivery
  SET estimated_arrival = v_new_eta,
      updated_at = now()
  WHERE id = p_delivery_id;
  
  RETURN v_new_eta;
END;
$$ LANGUAGE plpgsql;

-- Function: Refresh heatmaps
CREATE OR REPLACE FUNCTION refresh_heatmaps()
RETURNS void AS $$
BEGIN
  REFRESH MATERIALIZED VIEW CONCURRENTLY issue_heatmap;
  REFRESH MATERIALIZED VIEW CONCURRENTLY marketplace_heatmap;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- TRIGGERS
-- ============================================

-- Trigger: Auto-generate tracking code
CREATE OR REPLACE FUNCTION auto_generate_tracking_code()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.tracking_code IS NULL THEN
    NEW.tracking_code := generate_tracking_code();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER delivery_tracking_code_trigger
BEFORE INSERT ON marketplace_delivery
FOR EACH ROW
EXECUTE FUNCTION auto_generate_tracking_code();

-- Trigger: Update delivery status timestamps
CREATE OR REPLACE FUNCTION update_delivery_status_timestamps()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status != OLD.status THEN
    CASE NEW.status
      WHEN 'confirmed' THEN NEW.confirmed_at := now();
      WHEN 'in_transit' THEN NEW.in_transit_at := now();
      WHEN 'delivered' THEN NEW.delivered_at := now();
      WHEN 'failed' THEN NEW.failed_at := now();
      WHEN 'cancelled' THEN NEW.cancelled_at := now();
      ELSE NULL;
    END CASE;
  END IF;
  
  NEW.updated_at := now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER delivery_status_timestamp_trigger
BEFORE UPDATE ON marketplace_delivery
FOR EACH ROW
EXECUTE FUNCTION update_delivery_status_timestamps();

-- Trigger: Update coordinates from lat/lng
CREATE OR REPLACE FUNCTION update_location_coordinates()
RETURNS TRIGGER AS $$
BEGIN
  NEW.coordinates := ST_SetSRID(ST_MakePoint(NEW.longitude, NEW.latitude), 4326)::geography;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER location_point_coords_trigger
BEFORE INSERT OR UPDATE ON location_point
FOR EACH ROW
EXECUTE FUNCTION update_location_coordinates();

CREATE TRIGGER delivery_tracking_coords_trigger
BEFORE INSERT OR UPDATE ON delivery_tracking_update
FOR EACH ROW
EXECUTE FUNCTION update_location_coordinates();

-- ============================================
-- VIEWS
-- ============================================

-- View: Active deliveries with locations
CREATE VIEW active_deliveries AS
SELECT 
  md.id,
  md.tracking_code,
  md.status,
  md.delivery_method,
  seller.display_name as seller_name,
  buyer.display_name as buyer_name,
  pickup.formatted_address as pickup_address,
  dropoff.formatted_address as dropoff_address,
  current_loc.latitude as current_latitude,
  current_loc.longitude as current_longitude,
  md.estimated_arrival,
  md.route_distance_km,
  md.created_at
FROM marketplace_delivery md
JOIN profile seller ON md.seller_profile_id = seller.id
JOIN profile buyer ON md.buyer_profile_id = buyer.id
JOIN location_point pickup ON md.pickup_location_id = pickup.id
JOIN location_point dropoff ON md.dropoff_location_id = dropoff.id
LEFT JOIN location_point current_loc ON md.current_location_id = current_loc.id
WHERE md.status IN ('confirmed', 'pickup_ready', 'in_transit', 'out_for_delivery')
ORDER BY md.created_at DESC;

-- ============================================
-- COMMENTS
-- ============================================

COMMENT ON TABLE location_point IS 'Geographic coordinates and addresses';
COMMENT ON TABLE surva_jurisdiction IS 'Geographic boundaries for SURVA groups';
COMMENT ON TABLE marketplace_delivery IS 'Delivery tracking for marketplace transactions';
COMMENT ON TABLE delivery_tracking_update IS 'Real-time GPS tracking updates';
COMMENT ON FUNCTION find_surva_by_location IS 'Find SURVA group containing a geographic point';
COMMENT ON FUNCTION find_nearby_issues IS 'Find civic issues within radius of a location';
COMMENT ON FUNCTION calculate_delivery_cost IS 'Calculate delivery cost based on distance and method';
