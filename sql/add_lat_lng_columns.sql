-- Add latitude and longitude columns to issues table for map display

-- Add columns if they don't exist
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'issues' AND column_name = 'location_lat'
  ) THEN
    ALTER TABLE issues ADD COLUMN location_lat DOUBLE PRECISION;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'issues' AND column_name = 'location_lng'
  ) THEN
    ALTER TABLE issues ADD COLUMN location_lng DOUBLE PRECISION;
  END IF;

  -- Also add coordinates column for PostGIS if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'issues' AND column_name = 'coordinates'
  ) THEN
    -- Enable PostGIS extension if not already enabled
    CREATE EXTENSION IF NOT EXISTS postgis;
    
    -- Add geography column for precise geospatial queries
    ALTER TABLE issues ADD COLUMN coordinates geography(Point,4326);
  END IF;
END $$;

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS issues_location_lat_idx ON issues(location_lat);
CREATE INDEX IF NOT EXISTS issues_location_lng_idx ON issues(location_lng);
CREATE INDEX IF NOT EXISTS issues_coordinates_idx ON issues USING GIST(coordinates);

-- Update existing issues that have coordinates but no lat/lng
-- Extract lat/lng from coordinates geography column
UPDATE issues 
SET 
  location_lat = ST_Y(coordinates::geometry),
  location_lng = ST_X(coordinates::geometry)
WHERE 
  coordinates IS NOT NULL 
  AND (location_lat IS NULL OR location_lng IS NULL);

-- Create a function to automatically sync lat/lng when coordinates are updated
CREATE OR REPLACE FUNCTION sync_coordinates_to_lat_lng()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.coordinates IS NOT NULL THEN
    NEW.location_lat := ST_Y(NEW.coordinates::geometry);
    NEW.location_lng := ST_X(NEW.coordinates::geometry);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically sync coordinates
DROP TRIGGER IF EXISTS sync_coordinates_trigger ON issues;
CREATE TRIGGER sync_coordinates_trigger
  BEFORE INSERT OR UPDATE OF coordinates ON issues
  FOR EACH ROW
  EXECUTE FUNCTION sync_coordinates_to_lat_lng();

-- Update the coordinate update function to also set lat/lng
CREATE OR REPLACE FUNCTION update_issue_coordinates(
  issue_id UUID,
  lat DOUBLE PRECISION,
  lon DOUBLE PRECISION
) RETURNS VOID AS $$
BEGIN
  UPDATE issues 
  SET 
    coordinates = ST_SetSRID(ST_MakePoint(lon, lat), 4326)::geography,
    location_lat = lat,
    location_lng = lon
  WHERE id = issue_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION update_issue_coordinates(UUID, DOUBLE PRECISION, DOUBLE PRECISION) TO authenticated;
