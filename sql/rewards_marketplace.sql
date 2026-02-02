-- Hero Rewards Marketplace Database Schema

-- Rewards Table: Available vouchers and green incentives
CREATE TABLE IF NOT EXISTS rewards (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL, -- 'transport', 'food', 'shopping', 'entertainment', 'eco_products'
  partner_name TEXT NOT NULL, -- Business/organization offering the reward
  partner_logo_url TEXT,
  points_required INTEGER NOT NULL,
  discount_value TEXT, -- e.g., '₹200 off', '20% discount', 'Free delivery'
  terms_conditions TEXT,
  stock_available INTEGER DEFAULT -1, -- -1 means unlimited, >0 for limited stock
  expiry_date TIMESTAMPTZ,
  is_active BOOLEAN DEFAULT true,
  is_featured BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- User Redemptions: Track when users claim rewards
CREATE TABLE IF NOT EXISTS user_redemptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  reward_id UUID NOT NULL REFERENCES rewards(id) ON DELETE CASCADE,
  voucher_code TEXT UNIQUE NOT NULL, -- Auto-generated unique code
  points_spent INTEGER NOT NULL,
  status TEXT DEFAULT 'active', -- 'active', 'used', 'expired'
  redeemed_at TIMESTAMPTZ DEFAULT NOW(),
  used_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Points History: Audit trail for all point transactions
CREATE TABLE IF NOT EXISTS points_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  points_change INTEGER NOT NULL, -- Positive for earning, negative for spending
  transaction_type TEXT NOT NULL, -- 'earned_report', 'earned_resolution', 'earned_comment', 'spent_reward', 'bonus_streak'
  description TEXT,
  reference_id UUID, -- Can link to issue_id, comment_id, or reward_id
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS rewards_category_idx ON rewards(category) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS rewards_points_idx ON rewards(points_required) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS rewards_featured_idx ON rewards(is_featured) WHERE is_active = true AND is_featured = true;
CREATE INDEX IF NOT EXISTS user_redemptions_user_idx ON user_redemptions(user_id);
CREATE INDEX IF NOT EXISTS user_redemptions_status_idx ON user_redemptions(user_id, status);
CREATE INDEX IF NOT EXISTS points_history_user_idx ON points_history(user_id, created_at DESC);

-- Enable Row Level Security
ALTER TABLE rewards ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_redemptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE points_history ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Rewards are viewable by everyone" ON rewards;
DROP POLICY IF EXISTS "User redemptions are viewable by user" ON user_redemptions;
DROP POLICY IF EXISTS "Users can insert their own redemptions" ON user_redemptions;
DROP POLICY IF EXISTS "Points history viewable by user" ON points_history;
DROP POLICY IF EXISTS "System can insert points history" ON points_history;

-- RLS Policies

-- Rewards: Everyone can view active rewards
CREATE POLICY "Rewards are viewable by everyone"
  ON rewards FOR SELECT
  USING (is_active = true);

-- User Redemptions: Users can only see their own redemptions
CREATE POLICY "User redemptions are viewable by user"
  ON user_redemptions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own redemptions"
  ON user_redemptions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Points History: Users can only view their own history
CREATE POLICY "Points history viewable by user"
  ON points_history FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "System can insert points history"
  ON points_history FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Function to generate unique voucher codes
CREATE OR REPLACE FUNCTION generate_voucher_code()
RETURNS TEXT AS $$
DECLARE
  code TEXT;
  exists BOOLEAN;
BEGIN
  LOOP
    -- Generate code: PREFIX-XXXXXX (e.g., AVY-A3K9M2)
    code := 'AVY-' || upper(substring(md5(random()::text) from 1 for 6));
    
    -- Check if code already exists
    SELECT EXISTS(SELECT 1 FROM user_redemptions WHERE voucher_code = code) INTO exists;
    
    EXIT WHEN NOT exists;
  END LOOP;
  
  RETURN code;
END;
$$ LANGUAGE plpgsql;

-- Function to redeem a reward (deduct points and create redemption)
CREATE OR REPLACE FUNCTION redeem_reward(
  p_reward_id UUID,
  p_user_id UUID
) RETURNS JSON AS $$
DECLARE
  v_reward RECORD;
  v_user_points INTEGER;
  v_voucher_code TEXT;
  v_redemption_id UUID;
  v_expires_at TIMESTAMPTZ;
BEGIN
  -- Get reward details
  SELECT * INTO v_reward FROM rewards 
  WHERE id = p_reward_id AND is_active = true;
  
  IF NOT FOUND THEN
    RETURN json_build_object('success', false, 'error', 'Reward not found or inactive');
  END IF;
  
  -- Check stock
  IF v_reward.stock_available = 0 THEN
    RETURN json_build_object('success', false, 'error', 'Reward out of stock');
  END IF;
  
  -- Get user points
  SELECT points INTO v_user_points FROM user_profiles WHERE id = p_user_id;
  
  IF NOT FOUND THEN
    RETURN json_build_object('success', false, 'error', 'User profile not found');
  END IF;
  
  -- Check if user has enough points
  IF v_user_points < v_reward.points_required THEN
    RETURN json_build_object(
      'success', false, 
      'error', 'Insufficient points',
      'required', v_reward.points_required,
      'available', v_user_points
    );
  END IF;
  
  -- Generate voucher code
  v_voucher_code := generate_voucher_code();
  
  -- Calculate expiry (30 days from now or reward expiry, whichever is earlier)
  v_expires_at := LEAST(
    NOW() + INTERVAL '30 days',
    COALESCE(v_reward.expiry_date, NOW() + INTERVAL '30 days')
  );
  
  -- Begin transaction
  -- 1. Deduct points from user
  UPDATE user_profiles 
  SET points = points - v_reward.points_required
  WHERE id = p_user_id;
  
  -- 2. Create redemption record
  INSERT INTO user_redemptions (
    user_id, reward_id, voucher_code, points_spent, expires_at
  ) VALUES (
    p_user_id, p_reward_id, v_voucher_code, v_reward.points_required, v_expires_at
  ) RETURNING id INTO v_redemption_id;
  
  -- 3. Record in points history
  INSERT INTO points_history (
    user_id, points_change, transaction_type, description, reference_id
  ) VALUES (
    p_user_id, 
    -v_reward.points_required, 
    'spent_reward', 
    'Redeemed: ' || v_reward.title,
    v_redemption_id
  );
  
  -- 4. Decrease stock if limited
  IF v_reward.stock_available > 0 THEN
    UPDATE rewards 
    SET stock_available = stock_available - 1
    WHERE id = p_reward_id;
  END IF;
  
  -- Return success with voucher details
  RETURN json_build_object(
    'success', true,
    'voucher_code', v_voucher_code,
    'redemption_id', v_redemption_id,
    'expires_at', v_expires_at,
    'reward_title', v_reward.title,
    'remaining_points', v_user_points - v_reward.points_required
  );
  
EXCEPTION WHEN OTHERS THEN
  RETURN json_build_object('success', false, 'error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Insert sample rewards data
INSERT INTO rewards (
  title, description, category, partner_name, partner_logo_url, 
  points_required, discount_value, terms_conditions, stock_available, is_featured
) VALUES 
-- Featured Eco Rewards
(
  '₹500 Off on Electric Scooter Rental',
  'Rent an electric scooter for a week and get ₹500 off! Zero emissions, maximum fun. Perfect for city commutes.',
  'transport',
  'EcoRide Delhi',
  'https://via.placeholder.com/100x100/22c55e/ffffff?text=ER',
  800,
  '₹500 Off',
  'Valid on weekly rentals only. Use code at checkout. Non-transferable.',
  50,
  true
),
(
  'Free Organic Meal at Green Cafe',
  'Enjoy a complimentary farm-to-table organic meal. Choose from our sustainable menu featuring locally sourced ingredients.',
  'food',
  'The Green Cafe',
  'https://via.placeholder.com/100x100/84cc16/ffffff?text=GC',
  300,
  'Free Meal (Worth ₹350)',
  'Valid for dine-in only. One voucher per person per visit. Valid for 30 days.',
  100,
  true
),
(
  '30% Off Sustainable Fashion',
  'Shop eco-friendly clothing made from organic cotton, bamboo, and recycled materials. Style meets sustainability.',
  'shopping',
  'EcoThreads',
  'https://via.placeholder.com/100x100/06b6d4/ffffff?text=ET',
  600,
  '30% Discount',
  'Valid on all products. Maximum discount ₹1000. Cannot be combined with other offers.',
  75,
  true
),

-- Transport Rewards
(
  '3 Free Metro Rides',
  'Get 3 complimentary metro rides on any Delhi Metro route. Beat traffic while reducing your carbon footprint.',
  'transport',
  'Delhi Metro',
  'https://via.placeholder.com/100x100/dc2626/ffffff?text=DM',
  200,
  '3 Free Rides',
  'Valid for 15 days. Present voucher code at ticket counter or use in mobile app.',
  200,
  false
),
(
  '₹200 Off on Bike Sharing',
  'Pedal your way through Delhi with bike sharing credits. Healthy for you, healthy for the planet.',
  'transport',
  'PedalShare',
  'https://via.placeholder.com/100x100/f59e0b/ffffff?text=PS',
  150,
  '₹200 Credit',
  'Valid for 60 days. Credits added to your PedalShare account.',
  -1,
  false
),

-- Food & Beverage
(
  '20% Off at Zero-Waste Restaurant',
  'Dine sustainably at Delhi''s first zero-waste restaurant. Every meal makes a difference.',
  'food',
  'Zero Waste Kitchen',
  'https://via.placeholder.com/100x100/10b981/ffffff?text=ZW',
  250,
  '20% Off',
  'Valid on total bill. Not valid on weekends. Maximum discount ₹500.',
  150,
  false
),
(
  'Buy 1 Get 1 Reusable Water Bottle',
  'Premium steel water bottles. Ditch plastic forever! Get two bottles for the price of one.',
  'eco_products',
  'HydroEco',
  'https://via.placeholder.com/100x100/3b82f6/ffffff?text=HE',
  400,
  'BOGO Offer',
  'Choose from multiple colors. Free home delivery. 10-year warranty.',
  80,
  false
),

-- Shopping
(
  '₹300 Off Eco-Friendly Home Products',
  'Upgrade your home with sustainable bamboo products, natural cleaners, and plastic-free alternatives.',
  'shopping',
  'GreenHome Store',
  'https://via.placeholder.com/100x100/8b5cf6/ffffff?text=GH',
  500,
  '₹300 Off',
  'Minimum purchase ₹1000. Valid on all eco-friendly products.',
  60,
  false
),
(
  'Free Solar Lamp with Purchase',
  'Buy any eco product worth ₹500+ and get a solar-powered lamp free! Light up sustainably.',
  'eco_products',
  'SolarLife',
  'https://via.placeholder.com/100x100/f97316/ffffff?text=SL',
  350,
  'Free Solar Lamp',
  'While stocks last. Lamp worth ₹600. Valid for 45 days.',
  40,
  false
),

-- Entertainment
(
  'Free Entry to Environmental Film Festival',
  'Attend Delhi''s biggest environmental film festival. Be inspired, be the change.',
  'entertainment',
  'EcoFlix Festival',
  'https://via.placeholder.com/100x100/ec4899/ffffff?text=EF',
  180,
  'Free Entry (Worth ₹500)',
  'Valid for one person. Festival dates: March 15-17. Present voucher at entrance.',
  500,
  false
),
(
  '2-for-1 Nature Walk & Bird Watching',
  'Explore Delhi''s biodiversity with expert guides. Bring a friend for free!',
  'entertainment',
  'WildDelhi',
  'https://via.placeholder.com/100x100/14b8a6/ffffff?text=WD',
  120,
  '2-for-1 Tour',
  'Advance booking required. Valid on weekends. 3-hour guided tour.',
  100,
  false
),

-- High-Value Rewards
(
  '₹2000 Off Solar Panel Installation',
  'Make your home solar-powered! Get a massive discount on rooftop solar panel installation.',
  'eco_products',
  'SunPower India',
  'https://via.placeholder.com/100x100/eab308/ffffff?text=SP',
  2000,
  '₹2000 Off',
  'Valid on installations worth ₹50,000+. Free site inspection included. 25-year warranty.',
  20,
  true
),
(
  'Weekend Eco-Resort Stay',
  'Escape to nature! 2-night stay at an eco-resort powered by renewable energy, organic food included.',
  'entertainment',
  'Green Valley Resort',
  'https://via.placeholder.com/100x100/059669/ffffff?text=GV',
  1500,
  '2N/3D Package (Worth ₹8000)',
  'Subject to availability. Blackout dates apply. Must book 2 weeks in advance.',
  15,
  true
)
ON CONFLICT DO NOTHING;

-- Create a view for active rewards with stock info
CREATE OR REPLACE VIEW active_rewards_view AS
SELECT 
  r.*,
  CASE 
    WHEN r.stock_available = -1 THEN 'unlimited'
    WHEN r.stock_available > 10 THEN 'available'
    WHEN r.stock_available > 0 THEN 'limited'
    ELSE 'out_of_stock'
  END as stock_status,
  COUNT(ur.id) as total_redemptions
FROM rewards r
LEFT JOIN user_redemptions ur ON r.id = ur.reward_id
WHERE r.is_active = true
  AND (r.expiry_date IS NULL OR r.expiry_date > NOW())
GROUP BY r.id;

-- Grant access to authenticated users
GRANT SELECT ON active_rewards_view TO authenticated;
