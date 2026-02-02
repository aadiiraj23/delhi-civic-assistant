-- Comprehensive Dummy Data for All Delhi Wards
-- Fixed version - removed 'title' column and merged title into description

-- ============================================
-- SOUTH DELHI ZONE
-- ============================================

-- Hauz Khas (High performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at) VALUES
('Overflowing garbage bin - Large bin near market is overflowing', 'waste', 'high', 'resolved', 'Hauz Khas Market', 28.5494, 77.2001, NOW() - INTERVAL '15 days', NOW() - INTERVAL '2 days'),
('Street lights not working - Multiple lights are out on main road', 'electricity', 'medium', 'resolved', 'Hauz Khas Main Road', 28.5500, 77.2010, NOW() - INTERVAL '12 days', NOW() - INTERVAL '1 day'),
('Deep pothole on road causing accidents', 'roads', 'urgent', 'resolved', 'Hauz Khas Village', 28.5485, 77.1995, NOW() - INTERVAL '10 days', NOW() - INTERVAL '3 days');

-- Greater Kailash (High performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at, user_id) VALUES
('Broken manhole cover - Dangerous open manhole on footpath', 'roads', 'urgent', 'resolved', 'GK Part 1', 28.5507, 77.2467, NOW() - INTERVAL '8 days', NOW() - INTERVAL '1 day', (SELECT id FROM profiles LIMIT 1)),
('Garbage not collected - Missed collection for 3 days', 'waste', 'high', 'resolved', 'GK M Block Market', 28.5515, 77.2470, NOW() - INTERVAL '5 days', NOW() - INTERVAL '6 hours', (SELECT id FROM profiles LIMIT 1));

-- Saket (Medium performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at, user_id) VALUES
('Illegal parking - Cars blocking main road near metro', 'roads', 'medium', 'in_progress', 'Saket District Centre', 28.5244, 77.2066, NOW() - INTERVAL '6 days', NULL, (SELECT id FROM profiles LIMIT 1)),
('Waste dumping - Open dumping of garbage near metro station', 'waste', 'high', 'acknowledged', 'Saket Metro', 28.5250, 77.2070, NOW() - INTERVAL '4 days', NULL, (SELECT id FROM profiles LIMIT 1));

-- Vasant Vihar (Good performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at, user_id) VALUES
('Tree trimming needed - Overgrown trees blocking road view', 'other', 'low', 'resolved', 'Vasant Vihar', 28.5671, 77.1587, NOW() - INTERVAL '7 days', NOW() - INTERVAL '2 days', (SELECT id FROM profiles LIMIT 1)),
('Water leakage from pipe near embassy area', 'water', 'high', 'resolved', 'Vasant Vihar Main', 28.5680, 77.1595, NOW() - INTERVAL '4 days', NOW() - INTERVAL '1 day', (SELECT id FROM profiles LIMIT 1));

-- Defence Colony (Medium performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at, user_id) VALUES
('Stray dogs - Pack of stray dogs creating problem in market area', 'other', 'medium', 'in_progress', 'Defence Colony Market', 28.5723, 77.2365, NOW() - INTERVAL '8 days', NULL, (SELECT id FROM profiles LIMIT 1)),
('Power cut - Frequent power failures in the area', 'electricity', 'high', 'acknowledged', 'Defence Colony', 28.5730, 77.2370, NOW() - INTERVAL '5 days', NULL, (SELECT id FROM profiles LIMIT 1));

-- Lajpat Nagar (Good performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at, user_id) VALUES
('Market cleanliness - Market area needs thorough cleaning', 'waste', 'medium', 'resolved', 'Lajpat Nagar Market', 28.5677, 77.2432, NOW() - INTERVAL '6 days', NOW() - INTERVAL '1 day', (SELECT id FROM profiles LIMIT 1)),
('Parking issue - Insufficient parking space near metro', 'roads', 'low', 'in_progress', 'Lajpat Nagar Metro', 28.5685, 77.2440, NOW() - INTERVAL '3 days', NULL, (SELECT id FROM profiles LIMIT 1));

-- Kalkaji (Medium-High performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at, user_id) VALUES
('Road repair needed - Main road has multiple potholes', 'roads', 'high', 'resolved', 'Kalkaji Extension', 28.5494, 77.2589, NOW() - INTERVAL '9 days', NOW() - INTERVAL '2 days', (SELECT id FROM profiles LIMIT 1)),
('Sewage blockage - Blocked sewage line causing overflow', 'water', 'urgent', 'resolved', 'Kalkaji Mandir Area', 28.5500, 77.2595, NOW() - INTERVAL '5 days', NOW() - INTERVAL '1 day', (SELECT id FROM profiles LIMIT 1));

-- Nehru Place (Medium performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at, user_id) VALUES
('Commercial waste - Office waste not collected regularly', 'waste', 'high', 'in_progress', 'Nehru Place Market', 28.5494, 77.2505, NOW() - INTERVAL '7 days', NULL, (SELECT id FROM profiles LIMIT 1)),
('Traffic congestion - Severe traffic issues throughout the day', 'roads', 'medium', 'acknowledged', 'Nehru Place Metro', 28.5500, 77.2512, NOW() - INTERVAL '4 days', NULL, (SELECT id FROM profiles LIMIT 1));

-- R.K. Puram (Good performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at, user_id) VALUES
('Park maintenance - Public park needs urgent attention', 'other', 'low', 'resolved', 'RK Puram Sector 1', 28.5631, 77.1810, NOW() - INTERVAL '6 days', NOW() - INTERVAL '1 day', (SELECT id FROM profiles LIMIT 1)),
('Street lights - Dark streets at night due to non-functional lights', 'electricity', 'medium', 'resolved', 'RK Puram Sector 2', 28.5640, 77.1820, NOW() - INTERVAL '4 days', NOW() - INTERVAL '12 hours', (SELECT id FROM profiles LIMIT 1));

-- Vasant Kunj (Lower performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at, user_id) VALUES
('Waterlogging - Street floods during even light rain', 'water', 'urgent', 'pending', 'Vasant Kunj Sector C', 28.5217, 77.1598, NOW() - INTERVAL '12 days', NULL, (SELECT id FROM profiles LIMIT 1)),
('Garbage disposal - No proper waste management system in place', 'waste', 'high', 'pending', 'Vasant Kunj Sector D', 28.5225, 77.1605, NOW() - INTERVAL '10 days', NULL, (SELECT id FROM profiles LIMIT 1));

-- ============================================
-- NORTH DELHI ZONE
-- ============================================

-- Rohini (Lower performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at, user_id) VALUES
('Broken sidewalk - Footpath completely damaged and dangerous', 'roads', 'high', 'pending', 'Rohini Sector 7', 28.7490, 77.0674, NOW() - INTERVAL '20 days', NULL, (SELECT id FROM profiles LIMIT 1)),
('Sewage overflow - Open sewage flowing on the street', 'water', 'urgent', 'pending', 'Rohini Sector 8', 28.7500, 77.0680, NOW() - INTERVAL '15 days', NULL, (SELECT id FROM profiles LIMIT 1)),
('Garbage pile - Huge garbage accumulation for weeks', 'waste', 'urgent', 'acknowledged', 'Rohini Sector 9', 28.7485, 77.0670, NOW() - INTERVAL '12 days', NULL, (SELECT id FROM profiles LIMIT 1));

-- Model Town (High performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at, user_id) VALUES
('Tree fallen - Large tree blocking the entire road', 'roads', 'urgent', 'resolved', 'Model Town Part 1', 28.7185, 77.1942, NOW() - INTERVAL '3 days', NOW() - INTERVAL '6 hours', (SELECT id FROM profiles LIMIT 1)),
('Water leak - Municipal pipe leaking continuously', 'water', 'high', 'resolved', 'Model Town Part 2', 28.7190, 77.1945, NOW() - INTERVAL '4 days', NOW() - INTERVAL '1 day', (SELECT id FROM profiles LIMIT 1));

-- Pitampura (Medium performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at, user_id) VALUES
('Market cleanliness - TV Market area extremely dirty', 'waste', 'medium', 'in_progress', 'Pitampura TV Market', 28.6948, 77.1311, NOW() - INTERVAL '7 days', NULL, (SELECT id FROM profiles LIMIT 1)),
('Power transformer - Transformer making loud disturbing noise', 'electricity', 'high', 'acknowledged', 'Pitampura Block A', 28.6955, 77.1318, NOW() - INTERVAL '5 days', NULL, (SELECT id FROM profiles LIMIT 1));

-- Shalimar Bagh (Good performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at, user_id) VALUES
('Road repair - Speed breaker damaged and dangerous', 'roads', 'medium', 'resolved', 'Shalimar Bagh Block A', 28.7146, 77.1482, NOW() - INTERVAL '6 days', NOW() - INTERVAL '1 day', (SELECT id FROM profiles LIMIT 1)),
('Garbage bins - Need more public waste bins in the area', 'waste', 'low', 'in_progress', 'Shalimar Bagh Main', 28.7155, 77.1490, NOW() - INTERVAL '4 days', NULL, (SELECT id FROM profiles LIMIT 1));

-- Narela (Lower performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at, user_id) VALUES
('Industrial pollution - Heavy air pollution from nearby factories', 'air', 'urgent', 'pending', 'Narela Industrial Area', 28.8519, 77.0925, NOW() - INTERVAL '18 days', NULL, (SELECT id FROM profiles LIMIT 1)),
('Road condition - Major road damage throughout the sector', 'roads', 'high', 'pending', 'Narela Main Road', 28.8525, 77.0932, NOW() - INTERVAL '16 days', NULL, (SELECT id FROM profiles LIMIT 1));

-- Ashok Vihar (Medium performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at, user_id) VALUES
('Parking problem - Cars blocking narrow residential lanes', 'roads', 'medium', 'in_progress', 'Ashok Vihar Phase 1', 28.6949, 77.1703, NOW() - INTERVAL '6 days', NULL, (SELECT id FROM profiles LIMIT 1)),
('Water supply - Very low water pressure in the area', 'water', 'high', 'acknowledged', 'Ashok Vihar Phase 2', 28.6956, 77.1710, NOW() - INTERVAL '5 days', NULL, (SELECT id FROM profiles LIMIT 1));

-- Mukherjee Nagar (Medium-High performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at, user_id) VALUES
('Student area issues - Library area needs regular cleaning', 'waste', 'medium', 'resolved', 'Mukherjee Nagar Market', 28.7052, 77.2112, NOW() - INTERVAL '5 days', NOW() - INTERVAL '1 day', (SELECT id FROM profiles LIMIT 1)),
('PG accommodation - Illegal construction complaint against building', 'other', 'low', 'in_progress', 'Mukherjee Nagar Main', 28.7060, 77.2120, NOW() - INTERVAL '8 days', NULL, (SELECT id FROM profiles LIMIT 1));

-- ============================================
-- EAST DELHI ZONE
-- ============================================

-- Preet Vihar (Medium performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at, user_id) VALUES
('Road damage - Multiple deep potholes on the main road', 'roads', 'high', 'in_progress', 'Preet Vihar Main', 28.6139, 77.2973, NOW() - INTERVAL '9 days', NULL, (SELECT id FROM profiles LIMIT 1)),
('Power cable - Dangerous hanging cables above the road', 'electricity', 'urgent', 'resolved', 'Preet Vihar Block A', 28.6145, 77.2980, NOW() - INTERVAL '4 days', NOW() - INTERVAL '1 day', (SELECT id FROM profiles LIMIT 1));

-- Laxmi Nagar (Medium performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at, user_id) VALUES
('Market waste - Market area is extremely dirty and unhygienic', 'waste', 'high', 'in_progress', 'Laxmi Nagar Market', 28.6358, 77.2777, NOW() - INTERVAL '7 days', NULL, (SELECT id FROM profiles LIMIT 1)),
('Traffic chaos - No traffic management causing daily jams', 'roads', 'medium', 'acknowledged', 'Laxmi Nagar Metro', 28.6365, 77.2785, NOW() - INTERVAL '6 days', NULL, (SELECT id FROM profiles LIMIT 1));

-- Shahdara (Lower performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at, user_id) VALUES
('Sewage problem - Sewage water overflowing on streets', 'water', 'urgent', 'pending', 'Shahdara Main Road', 28.6736, 77.2838, NOW() - INTERVAL '14 days', NULL, (SELECT id FROM profiles LIMIT 1)),
('Garbage burning - People burning waste openly causing pollution', 'air', 'high', 'pending', 'Shahdara Market', 28.6745, 77.2845, NOW() - INTERVAL '11 days', NULL, (SELECT id FROM profiles LIMIT 1));

-- Vivek Vihar (Medium performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at, user_id) VALUES
('Park maintenance - Community park completely neglected', 'other', 'low', 'in_progress', 'Vivek Vihar Block A', 28.6725, 77.2976, NOW() - INTERVAL '8 days', NULL, (SELECT id FROM profiles LIMIT 1)),
('Street lights - Several street lights not working for weeks', 'electricity', 'medium', 'acknowledged', 'Vivek Vihar Main', 28.6732, 77.2983, NOW() - INTERVAL '6 days', NULL, (SELECT id FROM profiles LIMIT 1));

-- Patparganj (Good performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at, user_id) VALUES
('Road resurfacing - Industrial area road needs complete repair', 'roads', 'medium', 'resolved', 'Patparganj Industrial Area', 28.6299, 77.2978, NOW() - INTERVAL '6 days', NOW() - INTERVAL '1 day', (SELECT id FROM profiles LIMIT 1)),
('Waste collection - Industrial waste not being collected properly', 'waste', 'high', 'resolved', 'Patparganj Main', 28.6306, 77.2985, NOW() - INTERVAL '5 days', NOW() - INTERVAL '2 days', (SELECT id FROM profiles LIMIT 1));

-- Yamuna Vihar (Lower performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at, user_id) VALUES
('Drainage blocked - Complete drainage system blockage', 'water', 'urgent', 'pending', 'Yamuna Vihar Block C', 28.6977, 77.2716, NOW() - INTERVAL '17 days', NULL, (SELECT id FROM profiles LIMIT 1)),
('No sanitation - Poor sanitation conditions throughout the area', 'waste', 'urgent', 'acknowledged', 'Yamuna Vihar Market', 28.6985, 77.2723, NOW() - INTERVAL '13 days', NULL, (SELECT id FROM profiles LIMIT 1));

-- ============================================
-- WEST DELHI ZONE
-- ============================================

-- Dwarka (Lower performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at, user_id) VALUES
('Flooding issue - Street completely floods during rain', 'water', 'urgent', 'pending', 'Dwarka Sector 7', 28.5921, 77.0460, NOW() - INTERVAL '25 days', NULL, (SELECT id FROM profiles LIMIT 1)),
('Construction debris - Construction waste blocking main roads', 'waste', 'high', 'pending', 'Dwarka Sector 8', 28.5930, 77.0465, NOW() - INTERVAL '18 days', NULL, (SELECT id FROM profiles LIMIT 1));

-- Janakpuri (Medium performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at, user_id) VALUES
('Park condition - District park in very poor condition', 'other', 'low', 'in_progress', 'Janakpuri District Centre', 28.6219, 77.0918, NOW() - INTERVAL '7 days', NULL, (SELECT id FROM profiles LIMIT 1)),
('Waste bins - Public waste bins have been removed', 'waste', 'medium', 'acknowledged', 'Janakpuri West', 28.6225, 77.0920, NOW() - INTERVAL '5 days', NULL, (SELECT id FROM profiles LIMIT 1));

-- Rajouri Garden (Good performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at, user_id) VALUES
('Market cleanliness - Shopping complex area needs cleaning', 'waste', 'medium', 'resolved', 'Rajouri Garden Market', 28.6419, 77.1212, NOW() - INTERVAL '5 days', NOW() - INTERVAL '1 day', (SELECT id FROM profiles LIMIT 1)),
('Parking slots - Insufficient parking space near metro', 'roads', 'low', 'in_progress', 'Rajouri Garden Metro', 28.6425, 77.1218, NOW() - INTERVAL '6 days', NULL, (SELECT id FROM profiles LIMIT 1));

-- Uttam Nagar (Lower performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at, user_id) VALUES
('Overcrowding - Extremely overcrowded market area daily', 'other', 'medium', 'pending', 'Uttam Nagar Market', 28.6219, 77.0655, NOW() - INTERVAL '15 days', NULL, (SELECT id FROM profiles LIMIT 1)),
('Sewage leak - Major sewage leakage creating health hazard', 'water', 'urgent', 'pending', 'Uttam Nagar West', 28.6227, 77.0662, NOW() - INTERVAL '13 days', NULL, (SELECT id FROM profiles LIMIT 1));

-- Paschim Vihar (Good performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at, user_id) VALUES
('Street repair - Main road needs complete resurfacing', 'roads', 'medium', 'resolved', 'Paschim Vihar Block A', 28.6696, 77.1019, NOW() - INTERVAL '6 days', NOW() - INTERVAL '2 days', (SELECT id FROM profiles LIMIT 1)),
('Water quality - Poor drinking water quality complaints', 'water', 'high', 'in_progress', 'Paschim Vihar Main', 28.6703, 77.1026, NOW() - INTERVAL '5 days', NULL, (SELECT id FROM profiles LIMIT 1));

-- Punjabi Bagh (Medium performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at, user_id) VALUES
('Traffic signal - Signal malfunction at major intersection', 'roads', 'high', 'acknowledged', 'Punjabi Bagh West', 28.6697, 77.1301, NOW() - INTERVAL '7 days', NULL, (SELECT id FROM profiles LIMIT 1)),
('Power cuts - Frequent power outages throughout the day', 'electricity', 'high', 'in_progress', 'Punjabi Bagh East', 28.6704, 77.1308, NOW() - INTERVAL '6 days', NULL, (SELECT id FROM profiles LIMIT 1));

-- ============================================
-- CENTRAL DELHI ZONE
-- ============================================

-- Connaught Place (Highest performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at, user_id) VALUES
('Tourist area - Increased waste in high-traffic tourist zone', 'waste', 'medium', 'resolved', 'CP Inner Circle', 28.6315, 77.2167, NOW() - INTERVAL '2 days', NOW() - INTERVAL '4 hours', (SELECT id FROM profiles LIMIT 1)),
('Parking chaos - Severe parking management issues', 'roads', 'medium', 'resolved', 'CP Outer Circle', 28.6320, 77.2170, NOW() - INTERVAL '3 days', NOW() - INTERVAL '8 hours', (SELECT id FROM profiles LIMIT 1));

-- Karol Bagh (Medium performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at, user_id) VALUES
('Market waste - Commercial waste overflowing from bins', 'waste', 'high', 'in_progress', 'Karol Bagh Market', 28.6517, 77.1902, NOW() - INTERVAL '6 days', NULL, (SELECT id FROM profiles LIMIT 1)),
('Traffic signal - Major signal not functioning properly', 'roads', 'high', 'acknowledged', 'Karol Bagh Metro', 28.6520, 77.1905, NOW() - INTERVAL '5 days', NULL, (SELECT id FROM profiles LIMIT 1));

-- Chandni Chowk (Medium performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at, user_id) VALUES
('Congestion - Extreme congestion in narrow heritage lanes', 'roads', 'high', 'in_progress', 'Chandni Chowk Market', 28.6506, 77.2303, NOW() - INTERVAL '8 days', NULL, (SELECT id FROM profiles LIMIT 1)),
('Heritage cleanliness - Tourist heritage area needs proper cleaning', 'waste', 'medium', 'acknowledged', 'Chandni Chowk Main', 28.6513, 77.2310, NOW() - INTERVAL '6 days', NULL, (SELECT id FROM profiles LIMIT 1));

-- Jama Masjid (Good performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at, user_id) VALUES
('Crowd management - Friday prayer crowds create congestion', 'other', 'medium', 'resolved', 'Jama Masjid Area', 28.6507, 77.2334, NOW() - INTERVAL '4 days', NOW() - INTERVAL '1 day', (SELECT id FROM profiles LIMIT 1)),
('Street vendors - Unauthorized street vendors blocking paths', 'other', 'low', 'in_progress', 'Jama Masjid Steps', 28.6514, 77.2341, NOW() - INTERVAL '7 days', NULL, (SELECT id FROM profiles LIMIT 1));

-- Kashmere Gate (Good performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at, user_id) VALUES
('ISBT area - Bus terminal area extremely dirty and unhygienic', 'waste', 'high', 'resolved', 'Kashmere Gate ISBT', 28.6675, 77.2271, NOW() - INTERVAL '5 days', NOW() - INTERVAL '1 day', (SELECT id FROM profiles LIMIT 1)),
('Pedestrian safety - Unsafe pedestrian crossing at busy junction', 'roads', 'high', 'in_progress', 'Kashmere Gate Metro', 28.6682, 77.2278, NOW() - INTERVAL '6 days', NULL, (SELECT id FROM profiles LIMIT 1));

-- India Gate (High performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at, user_id) VALUES
('Lawn maintenance - Public lawns need mowing and upkeep', 'other', 'low', 'resolved', 'India Gate Lawns', 28.6129, 77.2295, NOW() - INTERVAL '3 days', NOW() - INTERVAL '6 hours', (SELECT id FROM profiles LIMIT 1)),
('Fountain issue - Decorative water fountain not working', 'water', 'low', 'resolved', 'India Gate Area', 28.6136, 77.2302, NOW() - INTERVAL '2 days', NOW() - INTERVAL '12 hours', (SELECT id FROM profiles LIMIT 1));

-- Assign all issues to their respective wards based on coordinates
UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'SD-HK'), zone_id = (SELECT id FROM wards_zones WHERE code = 'SD')
WHERE location_lat BETWEEN 28.548 AND 28.551 AND location_lng BETWEEN 77.199 AND 77.202 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'SD-GK'), zone_id = (SELECT id FROM wards_zones WHERE code = 'SD')
WHERE location_lat BETWEEN 28.549 AND 28.552 AND location_lng BETWEEN 77.245 AND 77.248 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'SD-SK'), zone_id = (SELECT id FROM wards_zones WHERE code = 'SD')
WHERE location_lat BETWEEN 28.523 AND 28.526 AND location_lng BETWEEN 77.205 AND 77.208 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'SD-VV'), zone_id = (SELECT id FROM wards_zones WHERE code = 'SD')
WHERE location_lat BETWEEN 28.566 AND 28.569 AND location_lng BETWEEN 77.157 AND 77.161 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'SD-DC'), zone_id = (SELECT id FROM wards_zones WHERE code = 'SD')
WHERE location_lat BETWEEN 28.571 AND 28.574 AND location_lng BETWEEN 77.235 AND 77.238 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'SD-LN'), zone_id = (SELECT id FROM wards_zones WHERE code = 'SD')
WHERE location_lat BETWEEN 28.566 AND 28.569 AND location_lng BETWEEN 77.242 AND 77.245 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'SD-KK'), zone_id = (SELECT id FROM wards_zones WHERE code = 'SD')
WHERE location_lat BETWEEN 28.548 AND 28.551 AND location_lng BETWEEN 77.257 AND 77.261 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'SD-NP'), zone_id = (SELECT id FROM wards_zones WHERE code = 'SD')
WHERE location_lat BETWEEN 28.548 AND 28.551 AND location_lng BETWEEN 77.249 AND 77.252 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'SD-RK'), zone_id = (SELECT id FROM wards_zones WHERE code = 'SD')
WHERE location_lat BETWEEN 28.562 AND 28.565 AND location_lng BETWEEN 77.180 AND 77.183 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'SD-VK'), zone_id = (SELECT id FROM wards_zones WHERE code = 'SD')
WHERE location_lat BETWEEN 28.520 AND 28.523 AND location_lng BETWEEN 77.158 AND 77.162 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'ND-RO'), zone_id = (SELECT id FROM wards_zones WHERE code = 'ND')
WHERE location_lat BETWEEN 28.748 AND 28.751 AND location_lng BETWEEN 77.066 AND 77.069 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'ND-MT'), zone_id = (SELECT id FROM wards_zones WHERE code = 'ND')
WHERE location_lat BETWEEN 28.717 AND 28.720 AND location_lng BETWEEN 77.193 AND 77.196 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'ND-PP'), zone_id = (SELECT id FROM wards_zones WHERE code = 'ND')
WHERE location_lat BETWEEN 28.694 AND 28.697 AND location_lng BETWEEN 77.130 AND 77.133 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'ND-SB'), zone_id = (SELECT id FROM wards_zones WHERE code = 'ND')
WHERE location_lat BETWEEN 28.713 AND 28.716 AND location_lng BETWEEN 77.147 AND 77.150 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'ND-NR'), zone_id = (SELECT id FROM wards_zones WHERE code = 'ND')
WHERE location_lat BETWEEN 28.850 AND 28.854 AND location_lng BETWEEN 77.091 AND 77.094 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'ND-AV'), zone_id = (SELECT id FROM wards_zones WHERE code = 'ND')
WHERE location_lat BETWEEN 28.694 AND 28.697 AND location_lng BETWEEN 77.169 AND 77.172 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'ND-MN'), zone_id = (SELECT id FROM wards_zones WHERE code = 'ND')
WHERE location_lat BETWEEN 28.704 AND 28.707 AND location_lng BETWEEN 77.210 AND 77.213 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'ED-PV'), zone_id = (SELECT id FROM wards_zones WHERE code = 'ED')
WHERE location_lat BETWEEN 28.613 AND 28.616 AND location_lng BETWEEN 77.296 AND 77.299 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'ED-LN'), zone_id = (SELECT id FROM wards_zones WHERE code = 'ED')
WHERE location_lat BETWEEN 28.635 AND 28.638 AND location_lng BETWEEN 77.276 AND 77.279 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'ED-SH'), zone_id = (SELECT id FROM wards_zones WHERE code = 'ED')
WHERE location_lat BETWEEN 28.672 AND 28.675 AND location_lng BETWEEN 77.282 AND 77.286 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'ED-VV'), zone_id = (SELECT id FROM wards_zones WHERE code = 'ED')
WHERE location_lat BETWEEN 28.671 AND 28.674 AND location_lng BETWEEN 77.296 AND 77.299 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'ED-PP'), zone_id = (SELECT id FROM wards_zones WHERE code = 'ED')
WHERE location_lat BETWEEN 28.629 AND 28.632 AND location_lng BETWEEN 77.296 AND 77.299 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'ED-YV'), zone_id = (SELECT id FROM wards_zones WHERE code = 'ED')
WHERE location_lat BETWEEN 28.696 AND 28.699 AND location_lng BETWEEN 77.270 AND 77.273 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'WD-DW'), zone_id = (SELECT id FROM wards_zones WHERE code = 'WD')
WHERE location_lat BETWEEN 28.591 AND 28.594 AND location_lng BETWEEN 77.045 AND 77.048 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'WD-JP'), zone_id = (SELECT id FROM wards_zones WHERE code = 'WD')
WHERE location_lat BETWEEN 28.621 AND 28.624 AND location_lng BETWEEN 77.091 AND 77.093 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'WD-RG'), zone_id = (SELECT id FROM wards_zones WHERE code = 'WD')
WHERE location_lat BETWEEN 28.641 AND 28.644 AND location_lng BETWEEN 77.120 AND 77.123 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'WD-UN'), zone_id = (SELECT id FROM wards_zones WHERE code = 'WD')
WHERE location_lat BETWEEN 28.621 AND 28.624 AND location_lng BETWEEN 77.064 AND 77.067 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'WD-PV'), zone_id = (SELECT id FROM wards_zones WHERE code = 'WD')
WHERE location_lat BETWEEN 28.669 AND 28.672 AND location_lng BETWEEN 77.101 AND 77.104 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'WD-PB'), zone_id = (SELECT id FROM wards_zones WHERE code = 'WD')
WHERE location_lat BETWEEN 28.669 AND 28.672 AND location_lng BETWEEN 77.129 AND 77.132 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'CD-CP'), zone_id = (SELECT id FROM wards_zones WHERE code = 'CD')
WHERE location_lat BETWEEN 28.630 AND 28.633 AND location_lng BETWEEN 77.215 AND 77.218 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'CD-KB'), zone_id = (SELECT id FROM wards_zones WHERE code = 'CD')
WHERE location_lat BETWEEN 28.651 AND 28.653 AND location_lng BETWEEN 77.189 AND 77.192 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'CD-CC'), zone_id = (SELECT id FROM wards_zones WHERE code = 'CD')
WHERE location_lat BETWEEN 28.650 AND 28.652 AND location_lng BETWEEN 77.229 AND 77.232 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'CD-JM'), zone_id = (SELECT id FROM wards_zones WHERE code = 'CD')
WHERE location_lat BETWEEN 28.650 AND 28.652 AND location_lng BETWEEN 77.232 AND 77.235 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'CD-KG'), zone_id = (SELECT id FROM wards_zones WHERE code = 'CD')
WHERE location_lat BETWEEN 28.667 AND 28.669 AND location_lng BETWEEN 77.226 AND 77.229 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'CD-IG'), zone_id = (SELECT id FROM wards_zones WHERE code = 'CD')
WHERE location_lat BETWEEN 28.612 AND 28.614 AND location_lng BETWEEN 77.228 AND 77.231 AND ward_id IS NULL;

-- Update all ward statistics
SELECT update_all_ward_statistics();

-- Display comprehensive results
SELECT 
  w.name as ward_name,
  w.code as ward_code,
  z.name as zone_name,
  COUNT(i.id) as total_issues,
  COUNT(CASE WHEN i.status = 'resolved' THEN 1 END) as resolved,
  COUNT(CASE WHEN i.status = 'in_progress' THEN 1 END) as in_progress,
  COUNT(CASE WHEN i.status = 'acknowledged' THEN 1 END) as acknowledged,
  COUNT(CASE WHEN i.status = 'pending' THEN 1 END) as pending,
  COALESCE(ws.total_score, 0) as score
FROM wards w
LEFT JOIN wards_zones z ON w.zone_id = z.id
LEFT JOIN issues i ON i.ward_id = w.id
LEFT JOIN ward_statistics ws ON ws.ward_id = w.id
GROUP BY w.id, w.name, w.code, z.name, ws.total_score
HAVING COUNT(i.id) > 0
ORDER BY ws.total_score DESC NULLS LAST;
