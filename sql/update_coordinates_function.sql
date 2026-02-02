-- Function to update issue coordinates safely
CREATE OR REPLACE FUNCTION update_issue_coordinates(
  issue_id UUID,
  lat DOUBLE PRECISION,
  lon DOUBLE PRECISION
) RETURNS VOID AS $$
BEGIN
  UPDATE issues 
  SET coordinates = ST_SetSRID(ST_MakePoint(lon, lat), 4326)::geography
  WHERE id = issue_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION update_issue_coordinates(UUID, DOUBLE PRECISION, DOUBLE PRECISION) TO authenticated;
