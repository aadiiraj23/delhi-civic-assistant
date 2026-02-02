-- ============================================
-- ADD RESOLUTION PROOF IMAGE FEATURE
-- ============================================
-- This migration adds fields to store proof images when authorities resolve issues

-- Add new columns to issues table
ALTER TABLE issues 
ADD COLUMN IF NOT EXISTS resolution_proof_url TEXT,
ADD COLUMN IF NOT EXISTS resolution_notes TEXT,
ADD COLUMN IF NOT EXISTS resolved_by UUID REFERENCES auth.users(id),
ADD COLUMN IF NOT EXISTS admin_response TEXT;

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_issues_resolved_by ON issues(resolved_by);
CREATE INDEX IF NOT EXISTS idx_issues_resolution_proof ON issues(resolution_proof_url) WHERE resolution_proof_url IS NOT NULL;

-- Add comment to explain new columns
COMMENT ON COLUMN issues.resolution_proof_url IS 'URL of the proof image uploaded by authority when marking issue as resolved';
COMMENT ON COLUMN issues.resolution_notes IS 'Internal notes by authority about resolution';
COMMENT ON COLUMN issues.resolved_by IS 'User ID of the authority who resolved the issue';
COMMENT ON COLUMN issues.admin_response IS 'Public response message from authority to citizen';

-- Verification
SELECT 
  column_name, 
  data_type, 
  is_nullable
FROM information_schema.columns 
WHERE table_name = 'issues' 
AND column_name IN ('resolution_proof_url', 'resolution_notes', 'resolved_by', 'admin_response')
ORDER BY column_name;
