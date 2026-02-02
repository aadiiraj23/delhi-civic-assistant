-- ============================================
-- CREATE ISSUE_UPDATES TABLE
-- ============================================
-- This table tracks all status updates made to issues by authorities

-- Create issue_updates table
CREATE TABLE IF NOT EXISTS issue_updates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  issue_id UUID NOT NULL REFERENCES issues(id) ON DELETE CASCADE,
  status TEXT NOT NULL,
  update_text TEXT,
  updated_by UUID NOT NULL REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_issue_updates_issue_id ON issue_updates(issue_id);
CREATE INDEX IF NOT EXISTS idx_issue_updates_updated_by ON issue_updates(updated_by);
CREATE INDEX IF NOT EXISTS idx_issue_updates_created_at ON issue_updates(created_at DESC);

-- Enable RLS
ALTER TABLE issue_updates ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Issue updates are viewable by everyone"
  ON issue_updates FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert issue updates"
  ON issue_updates FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = updated_by);

-- Add comment
COMMENT ON TABLE issue_updates IS 'Tracks all status updates made to issues by authorities';
