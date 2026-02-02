-- Complete Database Setup Script
-- Run this entire script in your Supabase SQL Editor
-- This creates all tables, policies, indexes, and enables real-time

-- ==============================================
-- PART 1: EXTENSIONS & SETUP
-- ==============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ==============================================
-- PART 2: TABLES
-- ==============================================

-- Issues Table
CREATE TABLE IF NOT EXISTS issues (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  location TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'reported',
  severity TEXT NOT NULL DEFAULT 'medium',
  image_url TEXT,
  upvotes INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  resolved_at TIMESTAMPTZ
);

-- User Profiles Table
CREATE TABLE IF NOT EXISTS user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  bio TEXT,
  avatar_url TEXT,
  points INTEGER DEFAULT 0,
  level INTEGER DEFAULT 1,
  login_streak INTEGER DEFAULT 0,
  last_login TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Comments Table
CREATE TABLE IF NOT EXISTS comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  issue_id UUID NOT NULL REFERENCES issues(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  comment TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================
-- PART 3: INDEXES
-- ==============================================

-- Issues indexes
CREATE INDEX IF NOT EXISTS issues_user_id_idx ON issues(user_id);
CREATE INDEX IF NOT EXISTS issues_status_idx ON issues(status);
CREATE INDEX IF NOT EXISTS issues_category_idx ON issues(category);
CREATE INDEX IF NOT EXISTS issues_severity_idx ON issues(severity);
CREATE INDEX IF NOT EXISTS issues_created_at_idx ON issues(created_at DESC);
CREATE INDEX IF NOT EXISTS issues_upvotes_idx ON issues(upvotes DESC);
CREATE INDEX IF NOT EXISTS issues_status_upvotes_idx ON issues(status, upvotes DESC);
CREATE INDEX IF NOT EXISTS issues_category_upvotes_idx ON issues(category, upvotes DESC);

-- Comments indexes
CREATE INDEX IF NOT EXISTS comments_issue_id_idx ON comments(issue_id);
CREATE INDEX IF NOT EXISTS comments_user_id_idx ON comments(user_id);
CREATE INDEX IF NOT EXISTS comments_created_at_idx ON comments(created_at DESC);

-- User profiles indexes
CREATE INDEX IF NOT EXISTS user_profiles_points_idx ON user_profiles(points DESC);

-- ==============================================
-- PART 4: ROW LEVEL SECURITY (RLS)
-- ==============================================

-- Enable RLS on all tables
ALTER TABLE issues ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any
DROP POLICY IF EXISTS "Issues are viewable by everyone" ON issues;
DROP POLICY IF EXISTS "Authenticated users can insert issues" ON issues;
DROP POLICY IF EXISTS "Users can update their own issues" ON issues;
DROP POLICY IF EXISTS "Users can delete their own issues" ON issues;

DROP POLICY IF EXISTS "Profiles are viewable by everyone" ON user_profiles;
DROP POLICY IF EXISTS "Users can insert their own profile" ON user_profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON user_profiles;

DROP POLICY IF EXISTS "Comments are viewable by everyone" ON comments;
DROP POLICY IF EXISTS "Authenticated users can insert comments" ON comments;

-- Issues Policies
CREATE POLICY "Issues are viewable by everyone"
  ON issues FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can insert issues"
  ON issues FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own issues"
  ON issues FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own issues"
  ON issues FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- User Profiles Policies
CREATE POLICY "Profiles are viewable by everyone"
  ON user_profiles FOR SELECT
  USING (true);

CREATE POLICY "Users can insert their own profile"
  ON user_profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON user_profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Comments Policies
CREATE POLICY "Comments are viewable by everyone"
  ON comments FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can insert comments"
  ON comments FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- ==============================================
-- PART 5: TRIGGERS & FUNCTIONS
-- ==============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger for issues table
DROP TRIGGER IF EXISTS update_issues_updated_at ON issues;
CREATE TRIGGER update_issues_updated_at
  BEFORE UPDATE ON issues
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Function to create user profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_profiles (id, full_name, created_at)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'User'),
    NOW()
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile on user signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ==============================================
-- PART 6: ENABLE REALTIME
-- ==============================================

-- Enable realtime for issues table
ALTER PUBLICATION supabase_realtime ADD TABLE issues;

-- Enable realtime for comments table
ALTER PUBLICATION supabase_realtime ADD TABLE comments;

-- ==============================================
-- PART 7: DATA VERIFICATION
-- ==============================================

-- Verify setup
SELECT 
  'Database setup complete!' as status,
  (SELECT COUNT(*) FROM issues) as total_issues,
  (SELECT COUNT(*) FROM user_profiles) as total_users,
  (SELECT COUNT(*) FROM comments) as total_comments,
  (SELECT SUM(upvotes) FROM issues) as total_upvotes;

-- List all tables
SELECT 
  tablename,
  'Table created successfully' as status
FROM pg_tables 
WHERE schemaname = 'public'
  AND tablename IN ('issues', 'user_profiles', 'comments');

-- List all indexes
SELECT
  indexname,
  'Index created successfully' as status
FROM pg_indexes
WHERE schemaname = 'public'
  AND tablename IN ('issues', 'user_profiles', 'comments');

-- Verify RLS is enabled
SELECT
  tablename,
  CASE 
    WHEN rowsecurity THEN 'RLS Enabled ✓'
    ELSE 'RLS NOT Enabled ✗'
  END as rls_status
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN ('issues', 'user_profiles', 'comments');

-- ==============================================
-- SETUP COMPLETE!
-- ==============================================
-- Next steps:
-- 1. Create Storage Buckets in Supabase Dashboard:
--    - issue-images (public)
--    - avatars (public)
-- 2. Configure your .env file with Supabase credentials
-- 3. Run: npm install && npm run dev
-- ==============================================
