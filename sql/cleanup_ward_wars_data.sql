-- Cleanup script for Ward Wars dummy data
-- Run this BEFORE running ward_wars_dummy_data_final.sql

-- Fix invalid status values first (convert 'pending' to 'reported')
UPDATE issues SET status = 'reported' 
WHERE status = 'pending' OR status NOT IN ('reported', 'acknowledged', 'in_progress', 'resolved', 'closed');

-- Option 1: Delete all test issues without user_id (recommended)
DELETE FROM issues WHERE user_id IS NULL;

-- Option 2: Just fix statuses and keep existing data (comment out above DELETE)
-- UPDATE issues SET status = 'reported' WHERE status = 'pending';

-- Reset ward assignments
UPDATE issues SET ward_id = NULL, zone_id = NULL WHERE ward_id IS NOT NULL;

-- Verify cleanup
SELECT 
  'Cleanup complete' as message,
  COUNT(*) as total_issues,
  COUNT(CASE WHEN status = 'reported' THEN 1 END) as reported,
  COUNT(CASE WHEN status = 'acknowledged' THEN 1 END) as acknowledged,
  COUNT(CASE WHEN status = 'in_progress' THEN 1 END) as in_progress,
  COUNT(CASE WHEN status = 'resolved' THEN 1 END) as resolved,
  COUNT(CASE WHEN status = 'closed' THEN 1 END) as closed,
  COUNT(CASE WHEN status NOT IN ('reported', 'acknowledged', 'in_progress', 'resolved', 'closed') THEN 1 END) as invalid_status
FROM issues;
