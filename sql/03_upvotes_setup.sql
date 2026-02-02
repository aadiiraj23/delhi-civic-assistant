-- Upvoting System SQL Setup
-- Run this in your Supabase SQL Editor

-- Add upvotes column to issues table if it doesn't exist
ALTER TABLE issues 
ADD COLUMN IF NOT EXISTS upvotes INTEGER DEFAULT 0;

-- Update existing issues to have 0 upvotes if NULL
UPDATE issues 
SET upvotes = 0 
WHERE upvotes IS NULL;

-- Create index for efficient sorting by upvotes
CREATE INDEX IF NOT EXISTS issues_upvotes_idx ON issues(upvotes DESC);

-- Optional: Create a composite index for filtering and sorting
CREATE INDEX IF NOT EXISTS issues_status_upvotes_idx ON issues(status, upvotes DESC);
CREATE INDEX IF NOT EXISTS issues_category_upvotes_idx ON issues(category, upvotes DESC);

-- Verify the setup
SELECT 
  'Upvotes column added successfully' as status,
  COUNT(*) as total_issues,
  SUM(upvotes) as total_upvotes,
  MAX(upvotes) as highest_upvotes,
  AVG(upvotes)::numeric(10,2) as avg_upvotes
FROM issues;
