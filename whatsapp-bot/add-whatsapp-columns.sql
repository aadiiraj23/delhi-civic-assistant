-- Add missing columns for WhatsApp bot integration

-- Add image_urls array column
ALTER TABLE issues
ADD COLUMN IF NOT EXISTS image_urls TEXT[];

-- Add source tracking column
ALTER TABLE issues
ADD COLUMN IF NOT EXISTS source TEXT DEFAULT 'web';

-- Add user phone column
ALTER TABLE issues
ADD COLUMN IF NOT EXISTS user_phone TEXT;

-- Create index for phone lookup
CREATE INDEX IF NOT EXISTS idx_issues_user_phone ON issues(user_phone);

-- Update existing issues to have empty image array if null
UPDATE issues SET image_urls = '{}' WHERE image_urls IS NULL;
