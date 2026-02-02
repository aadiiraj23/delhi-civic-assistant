-- Seed Dummy Data for Ward Wars Testing
-- This creates diverse issues across different wards to demonstrate Ward Wars features

-- Insert dummy issues for South Delhi wards (Hauz Khas - High Performance)
INSERT INTO issues (title, description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at, user_id) VALUES
('Overflowing garbage bin', 'Large garbage bin near market is overflowing', 'waste', 'high', 'resolved', 'Hauz Khas Market, South Delhi', 28.5494, 77.2001, NOW() - INTERVAL '15 days', NOW() - INTERVAL '2 days', (SELECT id FROM profiles LIMIT 1)),
('Street light not working', 'Multiple street lights are out on main road', 'electricity', 'medium', 'resolved', 'Hauz Khas Main Road', 28.5500, 77.2010, NOW() - INTERVAL '12 days', NOW() - INTERVAL '1 day', (SELECT id FROM profiles LIMIT 1)),
('Pothole on road', 'Deep pothole causing accidents', 'roads', 'urgent', 'resolved', 'Hauz Khas Village', 28.5485, 77.1995, NOW() - INTERVAL '10 days', NOW() - INTERVAL '3 days', (SELECT id FROM profiles LIMIT 1)),
('Water leakage', 'Continuous water leakage from pipe', 'water', 'high', 'in_progress', 'Hauz Khas Enclave', 28.5505, 77.2005, NOW() - INTERVAL '5 days', NULL, (SELECT id FROM profiles LIMIT 1)),
('Air pollution complaint', 'Construction dust causing problems', 'air', 'medium', 'resolved', 'Hauz Khas Metro Station', 28.5490, 77.2008, NOW() - INTERVAL '8 days', NOW() - INTERVAL '1 day', (SELECT id FROM profiles LIMIT 1));

-- Greater Kailash (Medium-High Performance)
INSERT INTO issues (title, description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at, user_id) VALUES
('Broken manhole cover', 'Dangerous open manhole on footpath', 'roads', 'urgent', 'resolved', 'Greater Kailash Part 1', 28.5507, 77.2467, NOW() - INTERVAL '18 days', NOW() - INTERVAL '5 days', (SELECT id FROM profiles LIMIT 1)),
('Garbage not collected', 'Garbage collection missed for 3 days', 'waste', 'high', 'resolved', 'GK-1 M Block Market', 28.5515, 77.2470, NOW() - INTERVAL '7 days', NOW() - INTERVAL '2 days', (SELECT id FROM profiles LIMIT 1)),
('Power outage', 'Frequent power cuts in area', 'electricity', 'high', 'in_progress', 'Greater Kailash Part 2', 28.5500, 77.2460, NOW() - INTERVAL '4 days', NULL, (SELECT id FROM profiles LIMIT 1)),
('Water supply issue', 'No water supply since morning', 'water', 'urgent', 'acknowledged', 'GK-2 S Block', 28.5512, 77.2463, NOW() - INTERVAL '2 days', NULL, (SELECT id FROM profiles LIMIT 1));

-- Saket (Medium Performance)
INSERT INTO issues (title, description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at, user_id) VALUES
('Illegal parking', 'Cars blocking main road', 'roads', 'medium', 'pending', 'Saket District Centre', 28.5244, 77.2066, NOW() - INTERVAL '3 days', NULL, (SELECT id FROM profiles LIMIT 1)),
('Waste dumping', 'People dumping waste in open area', 'waste', 'high', 'pending', 'Saket Metro Area', 28.5250, 77.2070, NOW() - INTERVAL '5 days', NULL, (SELECT id FROM profiles LIMIT 1)),
('Street light issue', 'Dark street at night', 'electricity', 'medium', 'in_progress', 'Saket Malviya Nagar', 28.5240, 77.2060, NOW() - INTERVAL '8 days', NULL, (SELECT id FROM profiles LIMIT 1));

-- Rohini (Lower Performance)
INSERT INTO issues (title, description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at, user_id) VALUES
('Broken sidewalk', 'Footpath completely damaged', 'roads', 'high', 'pending', 'Rohini Sector 7', 28.7490, 77.0674, NOW() - INTERVAL '20 days', NULL, (SELECT id FROM profiles LIMIT 1)),
('Sewage overflow', 'Open sewage on street', 'water', 'urgent', 'pending', 'Rohini Sector 8', 28.7500, 77.0680, NOW() - INTERVAL '15 days', NULL, (SELECT id FROM profiles LIMIT 1)),
('Garbage pile', 'Huge garbage pile near residential area', 'waste', 'urgent', 'acknowledged', 'Rohini Sector 9', 28.7485, 77.0670, NOW() - INTERVAL '12 days', NULL, (SELECT id FROM profiles LIMIT 1));

-- Model Town (Good Performance)
INSERT INTO issues (title, description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at, user_id) VALUES
('Tree fallen', 'Large tree blocking road', 'roads', 'urgent', 'resolved', 'Model Town Part 1', 28.7185, 77.1942, NOW() - INTERVAL '6 days', NOW() - INTERVAL '1 day', (SELECT id FROM profiles LIMIT 1)),
('Stray dogs', 'Pack of stray dogs causing problems', 'other', 'medium', 'resolved', 'Model Town Part 2', 28.7190, 77.1945, NOW() - INTERVAL '10 days', NOW() - INTERVAL '2 days', (SELECT id FROM profiles LIMIT 1)),
('Water leak', 'Municipal water pipe leaking', 'water', 'high', 'resolved', 'Model Town Part 3', 28.7180, 77.1940, NOW() - INTERVAL '5 days', NOW() - INTERVAL '1 day', (SELECT id FROM profiles LIMIT 1));

-- Preet Vihar (Mixed Performance)
INSERT INTO issues (title, description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at, user_id) VALUES
('Road damage', 'Main road has multiple potholes', 'roads', 'high', 'in_progress', 'Preet Vihar Main Road', 28.6139, 77.2973, NOW() - INTERVAL '9 days', NULL, (SELECT id FROM profiles LIMIT 1)),
('Power cable hanging', 'Dangerous hanging power cables', 'electricity', 'urgent', 'resolved', 'Preet Vihar Block A', 28.6145, 77.2980, NOW() - INTERVAL '4 days', NOW() - INTERVAL '1 day', (SELECT id FROM profiles LIMIT 1)),
('Waste accumulation', 'Commercial waste not collected', 'waste', 'medium', 'resolved', 'Preet Vihar Market', 28.6135, 77.2970, NOW() - INTERVAL '7 days', NOW() - INTERVAL '2 days', (SELECT id FROM profiles LIMIT 1));

-- Dwarka (Lower Performance)
INSERT INTO issues (title, description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at, user_id) VALUES
('Flooding issue', 'Street floods during rain', 'water', 'urgent', 'pending', 'Dwarka Sector 7', 28.5921, 77.0460, NOW() - INTERVAL '25 days', NULL, (SELECT id FROM profiles LIMIT 1)),
('Construction debris', 'Construction waste on public road', 'waste', 'high', 'pending', 'Dwarka Sector 8', 28.5930, 77.0465, NOW() - INTERVAL '18 days', NULL, (SELECT id FROM profiles LIMIT 1)),
('No street lights', 'Entire street without lighting', 'electricity', 'high', 'acknowledged', 'Dwarka Sector 9', 28.5915, 77.0455, NOW() - INTERVAL '14 days', NULL, (SELECT id FROM profiles LIMIT 1));

-- Connaught Place (High Performance - Central)
INSERT INTO issues (title, description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at, user_id) VALUES
('Tourist area cleanliness', 'Increased waste in tourist area', 'waste', 'medium', 'resolved', 'Connaught Place Inner Circle', 28.6315, 77.2167, NOW() - INTERVAL '3 days', NOW() - INTERVAL '6 hours', (SELECT id FROM profiles LIMIT 1)),
('Parking chaos', 'Severe parking issues', 'roads', 'medium', 'resolved', 'Connaught Place Outer Circle', 28.6320, 77.2170, NOW() - INTERVAL '5 days', NOW() - INTERVAL '1 day', (SELECT id FROM profiles LIMIT 1)),
('Water fountain not working', 'Public fountain malfunction', 'water', 'low', 'resolved', 'Rajiv Chowk', 28.6325, 77.2165, NOW() - INTERVAL '2 days', NOW() - INTERVAL '12 hours', (SELECT id FROM profiles LIMIT 1)),
('Air quality monitor', 'Air quality monitor showing red', 'air', 'medium', 'in_progress', 'Parliament Street CP', 28.6310, 77.2160, NOW() - INTERVAL '1 day', NULL, (SELECT id FROM profiles LIMIT 1));

-- Karol Bagh (Medium Performance)
INSERT INTO issues (title, description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at, user_id) VALUES
('Market area waste', 'Market waste overflowing', 'waste', 'high', 'in_progress', 'Karol Bagh Market', 28.6517, 77.1902, NOW() - INTERVAL '6 days', NULL, (SELECT id FROM profiles LIMIT 1)),
('Traffic signal broken', 'Signal not functioning properly', 'roads', 'high', 'acknowledged', 'Karol Bagh Metro', 28.6520, 77.1905, NOW() - INTERVAL '8 days', NULL, (SELECT id FROM profiles LIMIT 1)),
('Water pressure low', 'Very low water pressure in pipes', 'water', 'medium', 'in_progress', 'Karol Bagh Ajmal Khan Road', 28.6515, 77.1900, NOW() - INTERVAL '4 days', NULL, (SELECT id FROM profiles LIMIT 1));

-- Janakpuri (Lower-Medium Performance)
INSERT INTO issues (title, description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at, user_id) VALUES
('Park maintenance', 'Public park in poor condition', 'other', 'low', 'pending', 'Janakpuri District Centre', 28.6219, 77.0918, NOW() - INTERVAL '10 days', NULL, (SELECT id FROM profiles LIMIT 1)),
('Waste bin missing', 'Public waste bins removed', 'waste', 'medium', 'pending', 'Janakpuri West', 28.6225, 77.0920, NOW() - INTERVAL '7 days', NULL, (SELECT id FROM profiles LIMIT 1)),
('Street light timing', 'Lights turn off too early', 'electricity', 'low', 'acknowledged', 'Janakpuri East', 28.6215, 77.0915, NOW() - INTERVAL '5 days', NULL, (SELECT id FROM profiles LIMIT 1));

-- Now assign all issues to their respective wards
UPDATE issues 
SET 
  ward_id = (SELECT id FROM wards WHERE code = 'SD-HK'),
  zone_id = (SELECT id FROM wards_zones WHERE code = 'SD')
WHERE location_lat BETWEEN 28.548 AND 28.551
  AND location_lng BETWEEN 77.199 AND 77.202
  AND ward_id IS NULL;

UPDATE issues 
SET 
  ward_id = (SELECT id FROM wards WHERE code = 'SD-GK'),
  zone_id = (SELECT id FROM wards_zones WHERE code = 'SD')
WHERE location_lat BETWEEN 28.549 AND 28.552
  AND location_lng BETWEEN 77.245 AND 77.248
  AND ward_id IS NULL;

UPDATE issues 
SET 
  ward_id = (SELECT id FROM wards WHERE code = 'SD-SK'),
  zone_id = (SELECT id FROM wards_zones WHERE code = 'SD')
WHERE location_lat BETWEEN 28.523 AND 28.526
  AND location_lng BETWEEN 77.205 AND 77.208
  AND ward_id IS NULL;

UPDATE issues 
SET 
  ward_id = (SELECT id FROM wards WHERE code = 'ND-RO'),
  zone_id = (SELECT id FROM wards_zones WHERE code = 'ND')
WHERE location_lat BETWEEN 28.748 AND 28.751
  AND location_lng BETWEEN 77.066 AND 77.069
  AND ward_id IS NULL;

UPDATE issues 
SET 
  ward_id = (SELECT id FROM wards WHERE code = 'ND-MT'),
  zone_id = (SELECT id FROM wards_zones WHERE code = 'ND')
WHERE location_lat BETWEEN 28.717 AND 28.720
  AND location_lng BETWEEN 77.193 AND 77.196
  AND ward_id IS NULL;

UPDATE issues 
SET 
  ward_id = (SELECT id FROM wards WHERE code = 'ED-PV'),
  zone_id = (SELECT id FROM wards_zones WHERE code = 'ED')
WHERE location_lat BETWEEN 28.613 AND 28.615
  AND location_lng BETWEEN 77.296 AND 77.299
  AND ward_id IS NULL;

UPDATE issues 
SET 
  ward_id = (SELECT id FROM wards WHERE code = 'WD-DW'),
  zone_id = (SELECT id FROM wards_zones WHERE code = 'WD')
WHERE location_lat BETWEEN 28.591 AND 28.594
  AND location_lng BETWEEN 77.045 AND 77.048
  AND ward_id IS NULL;

UPDATE issues 
SET 
  ward_id = (SELECT id FROM wards WHERE code = 'CD-CP'),
  zone_id = (SELECT id FROM wards_zones WHERE code = 'CD')
WHERE location_lat BETWEEN 28.630 AND 28.633
  AND location_lng BETWEEN 77.215 AND 77.218
  AND ward_id IS NULL;

UPDATE issues 
SET 
  ward_id = (SELECT id FROM wards WHERE code = 'CD-KB'),
  zone_id = (SELECT id FROM wards_zones WHERE code = 'CD')
WHERE location_lat BETWEEN 28.651 AND 28.653
  AND location_lng BETWEEN 77.189 AND 77.192
  AND ward_id IS NULL;

UPDATE issues 
SET 
  ward_id = (SELECT id FROM wards WHERE code = 'WD-JP'),
  zone_id = (SELECT id FROM wards_zones WHERE code = 'WD')
WHERE location_lat BETWEEN 28.621 AND 28.623
  AND location_lng BETWEEN 77.091 AND 77.093
  AND ward_id IS NULL;

-- Update all ward statistics to calculate scores
SELECT update_all_ward_statistics();

-- Display comprehensive results
SELECT 
  w.name as ward_name,
  w.code as ward_code,
  z.name as zone_name,
  COUNT(i.id) as total_issues,
  COUNT(CASE WHEN i.status = 'resolved' THEN 1 END) as resolved_issues,
  COUNT(CASE WHEN i.status = 'pending' THEN 1 END) as pending_issues,
  ws.total_score as score,
  ws.resolution_rate
FROM wards w
LEFT JOIN wards_zones z ON w.zone_id = z.id
LEFT JOIN issues i ON i.ward_id = w.id
LEFT JOIN ward_statistics ws ON ws.ward_id = w.id
GROUP BY w.id, w.name, w.code, z.name, ws.total_score, ws.resolution_rate
HAVING COUNT(i.id) > 0
ORDER BY ws.total_score DESC NULLS LAST;

-- Show summary by zone
SELECT 
  z.name as zone_name,
  COUNT(DISTINCT w.id) as wards_with_issues,
  COUNT(i.id) as total_issues,
  COUNT(CASE WHEN i.status = 'resolved' THEN 1 END) as resolved_issues,
  ROUND(AVG(ws.total_score), 2) as avg_zone_score
FROM wards_zones z
LEFT JOIN wards w ON w.zone_id = z.id
LEFT JOIN issues i ON i.ward_id = w.id
LEFT JOIN ward_statistics ws ON ws.ward_id = w.id
GROUP BY z.id, z.name
ORDER BY avg_zone_score DESC NULLS LAST;
