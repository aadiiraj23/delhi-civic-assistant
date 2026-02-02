-- Setup complaint ID auto-generation for WhatsApp bot

-- Create sequence for complaint IDs
CREATE SEQUENCE IF NOT EXISTS complaint_seq START 1;

-- Function to generate complaint ID
CREATE OR REPLACE FUNCTION generate_complaint_id()
RETURNS TRIGGER AS $$
BEGIN
  NEW.complaint_id := 'DEL-' || 
    CASE NEW.category
      WHEN 'waste' THEN 'WM'
      WHEN 'water' THEN 'WS'
      WHEN 'air' THEN 'AQ'
      WHEN 'roads' THEN 'RD'
      WHEN 'electricity' THEN 'EL'
      ELSE 'GN'
    END || '-' ||
    TO_CHAR(NOW(), 'YYYYMMDD') || '-' ||
    LPAD(nextval('complaint_seq')::TEXT, 4, '0');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to auto-generate complaint ID
DROP TRIGGER IF EXISTS set_complaint_id ON issues;
CREATE TRIGGER set_complaint_id
  BEFORE INSERT ON issues
  FOR EACH ROW
  WHEN (NEW.complaint_id IS NULL)
  EXECUTE FUNCTION generate_complaint_id();

-- Ensure complaint_id column exists and is unique
ALTER TABLE issues
ADD COLUMN IF NOT EXISTS complaint_id TEXT UNIQUE;
