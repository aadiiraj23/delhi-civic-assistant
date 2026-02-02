-- Ward Wars - Competitive Civic Gamification Database Schema
-- This creates the complete ward system for Delhi's civic competition

-- ==============================================
-- PART 1: WARDS STRUCTURE
-- ==============================================

-- Main Zones (Top-Level Competition)
CREATE TABLE IF NOT EXISTS wards_zones (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE, -- 'North Delhi', 'South Delhi', etc.
  code TEXT NOT NULL UNIQUE, -- 'ND', 'SD', etc.
  description TEXT,
  color TEXT DEFAULT '#3b82f6', -- Display color on map
  boundary geography(Polygon,4326), -- Geographic boundary
  population INTEGER DEFAULT 0,
  area_sqkm DECIMAL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Sub-Wards (Detailed Competition within zones)
CREATE TABLE IF NOT EXISTS wards (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  zone_id UUID NOT NULL REFERENCES wards_zones(id) ON DELETE CASCADE,
  name TEXT NOT NULL, -- 'Hauz Khas', 'Rohini', etc.
  code TEXT NOT NULL UNIQUE, -- 'SD-HK', 'ND-RO', etc.
  boundary geography(Polygon,4326), -- Geographic boundary
  population INTEGER DEFAULT 0,
  area_sqkm DECIMAL DEFAULT 0,
  officer_name TEXT, -- Ward officer responsible
  officer_contact TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(zone_id, name)
);

-- Ward Statistics (Real-time metrics)
CREATE TABLE IF NOT EXISTS ward_statistics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ward_id UUID REFERENCES wards(id) ON DELETE CASCADE,
  zone_id UUID REFERENCES wards_zones(id) ON DELETE CASCADE,
  
  -- Core Metrics
  total_issues INTEGER DEFAULT 0,
  resolved_issues INTEGER DEFAULT 0,
  in_progress_issues INTEGER DEFAULT 0,
  reported_issues INTEGER DEFAULT 0,
  
  -- Resolution Rate (40% weight)
  resolution_rate DECIMAL DEFAULT 0, -- Percentage
  resolution_score INTEGER DEFAULT 0, -- Out of 100
  
  -- Response Speed (30% weight)
  avg_response_hours DECIMAL DEFAULT 0,
  response_score INTEGER DEFAULT 0, -- Out of 100
  
  -- Citizen Participation (20% weight)
  active_reporters INTEGER DEFAULT 0,
  participation_rate DECIMAL DEFAULT 0, -- Per 10k residents
  participation_score INTEGER DEFAULT 0, -- Out of 100
  
  -- Community Verification (10% weight)
  verified_resolutions INTEGER DEFAULT 0,
  verification_rate DECIMAL DEFAULT 0, -- Percentage
  verification_score INTEGER DEFAULT 0, -- Out of 100
  
  -- Final Score
  total_score DECIMAL DEFAULT 0, -- Weighted average
  rank_in_zone INTEGER DEFAULT 0,
  rank_overall INTEGER DEFAULT 0,
  
  -- Timestamps
  last_updated TIMESTAMPTZ DEFAULT NOW(),
  calculation_date DATE DEFAULT CURRENT_DATE,
  
  -- Ensure one record per ward per day
  UNIQUE(ward_id, calculation_date),
  -- Either ward_id or zone_id must be set (for zone-level stats)
  CHECK (ward_id IS NOT NULL OR zone_id IS NOT NULL)
);

-- Ward Achievements & Milestones
CREATE TABLE IF NOT EXISTS ward_achievements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ward_id UUID REFERENCES wards(id) ON DELETE CASCADE,
  zone_id UUID REFERENCES wards_zones(id) ON DELETE CASCADE,
  achievement_type TEXT NOT NULL, -- 'streak', 'milestone', 'record', 'trophy'
  title TEXT NOT NULL,
  description TEXT,
  icon TEXT, -- Emoji or icon code
  earned_at TIMESTAMPTZ DEFAULT NOW(),
  metadata JSONB -- Additional data (streak count, record value, etc.)
);

-- ==============================================
-- PART 2: INDEXES
-- ==============================================

CREATE INDEX IF NOT EXISTS wards_zones_boundary_idx ON wards_zones USING GIST(boundary);
CREATE INDEX IF NOT EXISTS wards_boundary_idx ON wards USING GIST(boundary);
CREATE INDEX IF NOT EXISTS wards_zone_id_idx ON wards(zone_id);
CREATE INDEX IF NOT EXISTS ward_statistics_ward_id_idx ON ward_statistics(ward_id);
CREATE INDEX IF NOT EXISTS ward_statistics_zone_id_idx ON ward_statistics(zone_id);
CREATE INDEX IF NOT EXISTS ward_statistics_date_idx ON ward_statistics(calculation_date DESC);
CREATE INDEX IF NOT EXISTS ward_statistics_total_score_idx ON ward_statistics(total_score DESC);
CREATE INDEX IF NOT EXISTS ward_achievements_ward_idx ON ward_achievements(ward_id, earned_at DESC);

-- ==============================================
-- PART 3: ADD WARD ASSIGNMENT TO ISSUES
-- ==============================================

-- Add ward columns to issues table
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'issues' AND column_name = 'ward_id'
  ) THEN
    ALTER TABLE issues ADD COLUMN ward_id UUID REFERENCES wards(id) ON DELETE SET NULL;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'issues' AND column_name = 'zone_id'
  ) THEN
    ALTER TABLE issues ADD COLUMN zone_id UUID REFERENCES wards_zones(id) ON DELETE SET NULL;
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS issues_ward_id_idx ON issues(ward_id);
CREATE INDEX IF NOT EXISTS issues_zone_id_idx ON issues(zone_id);

-- ==============================================
-- PART 4: RLS POLICIES
-- ==============================================

ALTER TABLE wards_zones ENABLE ROW LEVEL SECURITY;
ALTER TABLE wards ENABLE ROW LEVEL SECURITY;
ALTER TABLE ward_statistics ENABLE ROW LEVEL SECURITY;
ALTER TABLE ward_achievements ENABLE ROW LEVEL SECURITY;

-- Everyone can view wards and statistics
CREATE POLICY "Zones are viewable by everyone"
  ON wards_zones FOR SELECT
  USING (true);

CREATE POLICY "Wards are viewable by everyone"
  ON wards FOR SELECT
  USING (true);

CREATE POLICY "Ward statistics are viewable by everyone"
  ON ward_statistics FOR SELECT
  USING (true);

CREATE POLICY "Ward achievements are viewable by everyone"
  ON ward_achievements FOR SELECT
  USING (true);

-- ==============================================
-- PART 5: WARD ASSIGNMENT FUNCTION
-- ==============================================

-- Function to assign ward to issue based on coordinates
CREATE OR REPLACE FUNCTION assign_issue_to_ward(
  issue_lat DOUBLE PRECISION,
  issue_lng DOUBLE PRECISION
) RETURNS TABLE(ward_id UUID, zone_id UUID) AS $$
DECLARE
  issue_point geography;
BEGIN
  -- Create point from coordinates
  issue_point := ST_SetSRID(ST_MakePoint(issue_lng, issue_lat), 4326)::geography;
  
  -- Find ward that contains this point
  RETURN QUERY
  SELECT w.id as ward_id, w.zone_id as zone_id
  FROM wards w
  WHERE ST_Contains(w.boundary::geometry, issue_point::geometry)
  LIMIT 1;
  
  -- If no ward found, return NULL
  IF NOT FOUND THEN
    RETURN QUERY SELECT NULL::UUID, NULL::UUID;
  END IF;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-assign ward when issue is created/updated with location
CREATE OR REPLACE FUNCTION auto_assign_ward_to_issue()
RETURNS TRIGGER AS $$
DECLARE
  ward_assignment RECORD;
BEGIN
  -- Only assign if we have coordinates
  IF NEW.location_lat IS NOT NULL AND NEW.location_lng IS NOT NULL THEN
    SELECT * INTO ward_assignment 
    FROM assign_issue_to_ward(NEW.location_lat, NEW.location_lng);
    
    NEW.ward_id := ward_assignment.ward_id;
    NEW.zone_id := ward_assignment.zone_id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS assign_ward_trigger ON issues;
CREATE TRIGGER assign_ward_trigger
  BEFORE INSERT OR UPDATE OF location_lat, location_lng ON issues
  FOR EACH ROW
  EXECUTE FUNCTION auto_assign_ward_to_issue();

-- ==============================================
-- PART 6: SCORING CALCULATION FUNCTIONS
-- ==============================================

-- Calculate Resolution Rate Score (40% weight)
CREATE OR REPLACE FUNCTION calculate_resolution_score(
  resolved BIGINT,
  total BIGINT
) RETURNS INTEGER AS $$
BEGIN
  IF total = 0 THEN RETURN 0; END IF;
  RETURN ROUND((resolved::DECIMAL / total::DECIMAL) * 100);
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Calculate Response Speed Score (30% weight)
CREATE OR REPLACE FUNCTION calculate_response_score(
  avg_hours DECIMAL
) RETURNS INTEGER AS $$
BEGIN
  CASE
    WHEN avg_hours <= 24 THEN RETURN 100;
    WHEN avg_hours <= 48 THEN RETURN 70;
    WHEN avg_hours <= 72 THEN RETURN 50;
    ELSE RETURN 30;
  END CASE;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Calculate Participation Score (20% weight)
CREATE OR REPLACE FUNCTION calculate_participation_score(
  active_reporters BIGINT,
  population INTEGER
) RETURNS INTEGER AS $$
DECLARE
  rate_per_10k DECIMAL;
BEGIN
  IF population = 0 THEN RETURN 0; END IF;
  
  -- Calculate reporters per 10,000 residents
  rate_per_10k := (active_reporters::DECIMAL / population::DECIMAL) * 10000;
  
  -- Score based on participation rate
  -- 100+ active per 10k = 100 points
  -- 50-100 per 10k = 70 points
  -- 20-50 per 10k = 50 points
  -- < 20 per 10k = 30 points
  CASE
    WHEN rate_per_10k >= 100 THEN RETURN 100;
    WHEN rate_per_10k >= 50 THEN RETURN 70;
    WHEN rate_per_10k >= 20 THEN RETURN 50;
    ELSE RETURN 30;
  END CASE;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Calculate Verification Score (10% weight)
CREATE OR REPLACE FUNCTION calculate_verification_score(
  verified BIGINT,
  resolved BIGINT
) RETURNS INTEGER AS $$
BEGIN
  IF resolved = 0 THEN RETURN 0; END IF;
  RETURN ROUND((verified::DECIMAL / resolved::DECIMAL) * 100);
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Calculate Final Ward Score (Weighted Average)
CREATE OR REPLACE FUNCTION calculate_ward_total_score(
  resolution_score INTEGER,
  response_score INTEGER,
  participation_score INTEGER,
  verification_score INTEGER
) RETURNS DECIMAL AS $$
BEGIN
  RETURN (
    resolution_score * 0.40 +
    response_score * 0.30 +
    participation_score * 0.20 +
    verification_score * 0.10
  );
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- ==============================================
-- PART 7: STATISTICS UPDATE FUNCTION
-- ==============================================

-- Update ward statistics for a specific ward
CREATE OR REPLACE FUNCTION update_ward_statistics(p_ward_id UUID)
RETURNS VOID AS $$
DECLARE
  v_ward RECORD;
  v_stats RECORD;
  v_resolution_score INTEGER;
  v_response_score INTEGER;
  v_participation_score INTEGER;
  v_verification_score INTEGER;
  v_total_score DECIMAL;
BEGIN
  -- Get ward info
  SELECT * INTO v_ward FROM wards WHERE id = p_ward_id;
  IF NOT FOUND THEN RETURN; END IF;
  
  -- Calculate statistics
  SELECT
    COUNT(*) as total_issues,
    COUNT(*) FILTER (WHERE status = 'resolved') as resolved_issues,
    COUNT(*) FILTER (WHERE status = 'in_progress') as in_progress_issues,
    COUNT(*) FILTER (WHERE status = 'reported') as reported_issues,
    AVG(EXTRACT(EPOCH FROM (updated_at - created_at)) / 3600) 
      FILTER (WHERE status != 'reported') as avg_response_hours,
    COUNT(DISTINCT user_id) as active_reporters
  INTO v_stats
  FROM issues
  WHERE ward_id = p_ward_id
    AND created_at >= CURRENT_DATE - INTERVAL '30 days';
  
  -- Calculate scores
  v_resolution_score := calculate_resolution_score(
    COALESCE(v_stats.resolved_issues, 0),
    COALESCE(v_stats.total_issues, 0)
  );
  
  v_response_score := calculate_response_score(
    COALESCE(v_stats.avg_response_hours, 999)
  );
  
  v_participation_score := calculate_participation_score(
    COALESCE(v_stats.active_reporters, 0),
    v_ward.population
  );
  
  -- For now, set verification to 0 (implement verification system later)
  v_verification_score := 0;
  
  v_total_score := calculate_ward_total_score(
    v_resolution_score,
    v_response_score,
    v_participation_score,
    v_verification_score
  );
  
  -- Upsert statistics
  INSERT INTO ward_statistics (
    ward_id,
    zone_id,
    total_issues,
    resolved_issues,
    in_progress_issues,
    reported_issues,
    resolution_rate,
    resolution_score,
    avg_response_hours,
    response_score,
    active_reporters,
    participation_rate,
    participation_score,
    verification_score,
    total_score,
    last_updated,
    calculation_date
  ) VALUES (
    p_ward_id,
    v_ward.zone_id,
    COALESCE(v_stats.total_issues, 0),
    COALESCE(v_stats.resolved_issues, 0),
    COALESCE(v_stats.in_progress_issues, 0),
    COALESCE(v_stats.reported_issues, 0),
    CASE WHEN v_stats.total_issues > 0 
      THEN (v_stats.resolved_issues::DECIMAL / v_stats.total_issues::DECIMAL) * 100 
      ELSE 0 END,
    v_resolution_score,
    COALESCE(v_stats.avg_response_hours, 0),
    v_response_score,
    COALESCE(v_stats.active_reporters, 0),
    CASE WHEN v_ward.population > 0 
      THEN (v_stats.active_reporters::DECIMAL / v_ward.population::DECIMAL) * 10000 
      ELSE 0 END,
    v_participation_score,
    v_verification_score,
    v_total_score,
    NOW(),
    CURRENT_DATE
  )
  ON CONFLICT (ward_id, calculation_date)
  DO UPDATE SET
    total_issues = EXCLUDED.total_issues,
    resolved_issues = EXCLUDED.resolved_issues,
    in_progress_issues = EXCLUDED.in_progress_issues,
    reported_issues = EXCLUDED.reported_issues,
    resolution_rate = EXCLUDED.resolution_rate,
    resolution_score = EXCLUDED.resolution_score,
    avg_response_hours = EXCLUDED.avg_response_hours,
    response_score = EXCLUDED.response_score,
    active_reporters = EXCLUDED.active_reporters,
    participation_rate = EXCLUDED.participation_rate,
    participation_score = EXCLUDED.participation_score,
    verification_score = EXCLUDED.verification_score,
    total_score = EXCLUDED.total_score,
    last_updated = NOW();
END;
$$ LANGUAGE plpgsql;

-- Update all ward statistics
CREATE OR REPLACE FUNCTION update_all_ward_statistics()
RETURNS VOID AS $$
DECLARE
  ward_record RECORD;
BEGIN
  FOR ward_record IN SELECT id FROM wards LOOP
    PERFORM update_ward_statistics(ward_record.id);
  END LOOP;
  
  -- Update ranks
  WITH ranked_wards AS (
    SELECT 
      ward_id,
      zone_id,
      total_score,
      ROW_NUMBER() OVER (PARTITION BY zone_id ORDER BY total_score DESC) as zone_rank,
      ROW_NUMBER() OVER (ORDER BY total_score DESC) as overall_rank
    FROM ward_statistics
    WHERE calculation_date = CURRENT_DATE
      AND ward_id IS NOT NULL
  )
  UPDATE ward_statistics ws
  SET 
    rank_in_zone = rw.zone_rank,
    rank_overall = rw.overall_rank
  FROM ranked_wards rw
  WHERE ws.ward_id = rw.ward_id
    AND ws.calculation_date = CURRENT_DATE;
END;
$$ LANGUAGE plpgsql;

-- Grant permissions
GRANT EXECUTE ON FUNCTION assign_issue_to_ward(DOUBLE PRECISION, DOUBLE PRECISION) TO authenticated;
GRANT EXECUTE ON FUNCTION update_ward_statistics(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION update_all_ward_statistics() TO authenticated;

-- ==============================================
-- PART 8: INSERT DELHI ZONES & SAMPLE WARDS
-- ==============================================

-- Insert main zones (approximate boundaries - replace with actual geojson)
INSERT INTO wards_zones (name, code, description, color, population, area_sqkm) VALUES
('North Delhi', 'ND', 'Northern administrative zone of Delhi', '#ef4444', 2800000, 440),
('South Delhi', 'SD', 'Southern administrative zone of Delhi', '#10b981', 2700000, 250),
('East Delhi', 'ED', 'Eastern administrative zone of Delhi', '#3b82f6', 2900000, 64),
('West Delhi', 'WD', 'Western administrative zone of Delhi', '#f59e0b', 2600000, 130),
('Central Delhi', 'CD', 'Central administrative zone of Delhi', '#8b5cf6', 700000, 25)
ON CONFLICT (code) DO NOTHING;

-- Insert sample wards (you'll need actual boundaries later)
-- South Delhi wards
INSERT INTO wards (zone_id, name, code, population, area_sqkm)
SELECT 
  (SELECT id FROM wards_zones WHERE code = 'SD'),
  ward_name,
  ward_code,
  ward_pop,
  ward_area
FROM (VALUES
  ('Hauz Khas', 'SD-HK', 250000, 20),
  ('Greater Kailash', 'SD-GK', 180000, 15),
  ('Saket', 'SD-SK', 200000, 18),
  ('Malviya Nagar', 'SD-MN', 220000, 22),
  ('Mehrauli', 'SD-MH', 150000, 25)
) AS wards_data(ward_name, ward_code, ward_pop, ward_area)
ON CONFLICT (code) DO NOTHING;

-- North Delhi wards
INSERT INTO wards (zone_id, name, code, population, area_sqkm)
SELECT 
  (SELECT id FROM wards_zones WHERE code = 'ND'),
  ward_name,
  ward_code,
  ward_pop,
  ward_area
FROM (VALUES
  ('Model Town', 'ND-MT', 200000, 18),
  ('Civil Lines', 'ND-CL', 150000, 12),
  ('Rohini', 'ND-RO', 450000, 80),
  ('Pitampura', 'ND-PP', 300000, 25),
  ('Jahangirpuri', 'ND-JP', 250000, 20)
) AS wards_data(ward_name, ward_code, ward_pop, ward_area)
ON CONFLICT (code) DO NOTHING;

-- East Delhi wards
INSERT INTO wards (zone_id, name, code, population, area_sqkm)
SELECT 
  (SELECT id FROM wards_zones WHERE code = 'ED'),
  ward_name,
  ward_code,
  ward_pop,
  ward_area
FROM (VALUES
  ('Preet Vihar', 'ED-PV', 200000, 10),
  ('Mayur Vihar', 'ED-MV', 250000, 12),
  ('Laxmi Nagar', 'ED-LN', 280000, 8),
  ('Shahdara', 'ED-SH', 350000, 15),
  ('Dilshad Garden', 'ED-DG', 180000, 10)
) AS wards_data(ward_name, ward_code, ward_pop, ward_area)
ON CONFLICT (code) DO NOTHING;

-- West Delhi wards
INSERT INTO wards (zone_id, name, code, population, area_sqkm)
SELECT 
  (SELECT id FROM wards_zones WHERE code = 'WD'),
  ward_name,
  ward_code,
  ward_pop,
  ward_area
FROM (VALUES
  ('Janakpuri', 'WD-JP', 300000, 22),
  ('Rajouri Garden', 'WD-RG', 250000, 18),
  ('Dwarka', 'WD-DW', 400000, 35),
  ('Tilak Nagar', 'WD-TN', 200000, 15),
  ('Patel Nagar', 'WD-PN', 180000, 12)
) AS wards_data(ward_name, ward_code, ward_pop, ward_area)
ON CONFLICT (code) DO NOTHING;

-- Central Delhi wards
INSERT INTO wards (zone_id, name, code, population, area_sqkm)
SELECT 
  (SELECT id FROM wards_zones WHERE code = 'CD'),
  ward_name,
  ward_code,
  ward_pop,
  ward_area
FROM (VALUES
  ('Connaught Place', 'CD-CP', 120000, 4),
  ('Karol Bagh', 'CD-KB', 180000, 6),
  ('Paharganj', 'CD-PG', 100000, 3),
  ('Daryaganj', 'CD-DG', 90000, 3),
  ('Chandni Chowk', 'CD-CC', 150000, 5)
) AS wards_data(ward_name, ward_code, ward_pop, ward_area)
ON CONFLICT (code) DO NOTHING;

-- Initial statistics calculation
SELECT update_all_ward_statistics();
