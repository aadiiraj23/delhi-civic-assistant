-- MASSIVE DELHI NCR WARD COVERAGE - 100+ Additional Wards
-- This adds comprehensive coverage for entire Delhi NCR region

-- ============================================
-- PART 1: ADD 100+ MORE WARDS FOR COMPLETE COVERAGE
-- ============================================

-- SOUTH DELHI - 20 more wards for complete coverage
INSERT INTO wards (zone_id, name, code, population, area_sqkm)
SELECT 
  (SELECT id FROM wards_zones WHERE code = 'SD'),
  ward_name,
  ward_code,
  ward_pop,
  ward_area
FROM (VALUES
  ('Sangam Vihar', 'SD-SV', 220000, 15),
  ('Tigri', 'SD-TI', 85000, 6),
  ('Madangir', 'SD-MG', 95000, 7),
  ('Ambedkar Nagar', 'SD-AN', 110000, 9),
  ('Khanpur', 'SD-KH', 125000, 11),
  ('Deoli', 'SD-DL', 105000, 8),
  ('Badarpur', 'SD-BP', 140000, 13),
  ('Molarband', 'SD-ML', 90000, 7),
  ('Jaitpur', 'SD-JP', 115000, 10),
  ('Okhla Phase 1', 'SD-O1', 130000, 12),
  ('Okhla Phase 2', 'SD-O2', 125000, 11),
  ('Govindpuri', 'SD-GV', 135000, 10),
  ('Kalkaji Extension', 'SD-KX', 120000, 9),
  ('Nehru Enclave', 'SD-NE', 100000, 8),
  ('East of Kailash', 'SD-EK', 115000, 9),
  ('Friends Colony', 'SD-FC', 95000, 7),
  ('Jangpura', 'SD-JG', 105000, 8),
  ('Bhogal', 'SD-BH', 110000, 9),
  ('Kotla Mubarakpur', 'SD-KM', 90000, 6),
  ('Panchsheel Park', 'SD-PP', 85000, 6)
) AS wards_data(ward_name, ward_code, ward_pop, ward_area)
ON CONFLICT DO NOTHING;

-- NORTH DELHI - 20 more wards for complete coverage
INSERT INTO wards (zone_id, name, code, population, area_sqkm)
SELECT 
  (SELECT id FROM wards_zones WHERE code = 'ND'),
  ward_name,
  ward_code,
  ward_pop,
  ward_area
FROM (VALUES
  ('Jahangirpuri', 'ND-JP', 250000, 18),
  ('Adarsh Nagar', 'ND-AN', 180000, 14),
  ('Azadpur', 'ND-AZ', 190000, 15),
  ('Badli', 'ND-BD', 160000, 22),
  ('Samaypur Badli', 'ND-SB2', 140000, 18),
  ('Shakur Basti', 'ND-SK', 170000, 13),
  ('Punjabi Bagh West', 'ND-PW', 155000, 12),
  ('Rani Bagh', 'ND-RB', 145000, 11),
  ('Shalimar Village', 'ND-SV', 135000, 10),
  ('Mangolpuri', 'ND-MP', 195000, 16),
  ('Sultanpuri', 'ND-SP', 210000, 17),
  ('Nangloi Jat', 'ND-NJ', 185000, 15),
  ('Nithari', 'ND-NT', 125000, 14),
  ('Pooth Khurd', 'ND-PK', 115000, 20),
  ('Singhu', 'ND-SI', 105000, 25),
  ('Narela Extension', 'ND-NX', 130000, 28),
  ('Bawana Extension', 'ND-BX', 145000, 30),
  ('Libaspur', 'ND-LB', 95000, 12),
  ('Holambi Kalan', 'ND-HK', 85000, 15),
  ('Mukarba Chowk', 'ND-MC', 120000, 16)
) AS wards_data(ward_name, ward_code, ward_pop, ward_area)
ON CONFLICT DO NOTHING;

-- EAST DELHI - 20 more wards for complete coverage
INSERT INTO wards (zone_id, name, code, population, area_sqkm)
SELECT 
  (SELECT id FROM wards_zones WHERE code = 'ED'),
  ward_name,
  ward_code,
  ward_pop,
  ward_area
FROM (VALUES
  ('Seelampur', 'ED-SP', 215000, 14),
  ('Shastri Park', 'ED-ST', 185000, 13),
  ('New Seelampur', 'ED-NS', 195000, 12),
  ('Tahirpur', 'ED-TP', 175000, 11),
  ('Jaffrabad', 'ED-JF', 205000, 15),
  ('Maujpur', 'ED-MP', 165000, 10),
  ('Gokulpuri', 'ED-GP', 190000, 13),
  ('Johripur', 'ED-JH', 155000, 12),
  ('Khajuri Khas', 'ED-KK', 145000, 14),
  ('Karawal Nagar', 'ED-KW', 225000, 19),
  ('Harsh Vihar', 'ED-HV', 135000, 11),
  ('Nand Nagri', 'ED-NN', 175000, 13),
  ('Sonia Vihar', 'ED-SV', 165000, 15),
  ('Gautam Puri', 'ED-GT', 145000, 10),
  ('Kondli', 'ED-KL', 185000, 16),
  ('Ghonda', 'ED-GH', 155000, 12),
  ('Babarpur', 'ED-BB', 195000, 14),
  ('Kalyanpuri', 'ED-KP', 175000, 13),
  ('Gazipur', 'ED-GZ', 165000, 18),
  ('Mayur Vihar Phase 2', 'ED-M2', 210000, 17)
) AS wards_data(ward_name, ward_code, ward_pop, ward_area)
ON CONFLICT DO NOTHING;

-- WEST DELHI - 20 more wards for complete coverage
INSERT INTO wards (zone_id, name, code, population, area_sqkm)
SELECT 
  (SELECT id FROM wards_zones WHERE code = 'WD'),
  ward_name,
  ward_code,
  ward_pop,
  ward_area
FROM (VALUES
  ('Uttam Nagar East', 'WD-UE', 245000, 19),
  ('Hastsal', 'WD-HS', 165000, 14),
  ('Mohan Garden', 'WD-MG', 185000, 15),
  ('Kakrola', 'WD-KK', 155000, 13),
  ('Bindapur', 'WD-BP', 195000, 17),
  ('Dwarka Sector 1', 'WD-D1', 175000, 14),
  ('Dwarka Sector 10', 'WD-D10', 185000, 15),
  ('Dwarka Sector 19', 'WD-D19', 165000, 13),
  ('Dwarka Sector 23', 'WD-D23', 155000, 12),
  ('Palam Extension', 'WD-PE', 145000, 16),
  ('Mahavir Enclave', 'WD-ME', 205000, 18),
  ('Palam Colony', 'WD-PC', 135000, 11),
  ('Raj Nagar Part 1', 'WD-R1', 125000, 10),
  ('Raj Nagar Part 2', 'WD-R2', 115000, 9),
  ('Najafgarh Extension', 'WD-NX', 195000, 32),
  ('Chhawla', 'WD-CH', 145000, 20),
  ('Rawta', 'WD-RW', 95000, 18),
  ('Dichaon Kalan', 'WD-DK', 85000, 16),
  ('Samalka', 'WD-SM', 105000, 22),
  ('Bijwasan', 'WD-BJ', 125000, 25)
) AS wards_data(ward_name, ward_code, ward_pop, ward_area)
ON CONFLICT DO NOTHING;

-- CENTRAL DELHI - 20 more wards for complete coverage
INSERT INTO wards (zone_id, name, code, population, area_sqkm)
SELECT 
  (SELECT id FROM wards_zones WHERE code = 'CD'),
  ward_name,
  ward_code,
  ward_pop,
  ward_area
FROM (VALUES
  ('Chanakyapuri', 'CD-CH', 85000, 7),
  ('Diplomatic Enclave', 'CD-DE', 55000, 5),
  ('R K Ashram Marg', 'CD-RK', 95000, 6),
  ('Tilak Marg', 'CD-TM', 105000, 7),
  ('Pandara Road', 'CD-PR', 65000, 4),
  ('Sansad Marg', 'CD-SM', 75000, 5),
  ('Raisina Hill', 'CD-RH', 45000, 3),
  ('Janpath', 'CD-JP', 85000, 6),
  ('Tolstoy Marg', 'CD-TO', 95000, 7),
  ('Curzon Road', 'CD-CR', 70000, 5),
  ('Teen Murti', 'CD-TT', 80000, 6),
  ('Motilal Nehru Marg', 'CD-ML', 90000, 7),
  ('Shankar Road', 'CD-SH', 100000, 8),
  ('Mandir Marg', 'CD-MM', 110000, 8),
  ('Rajpath', 'CD-RP2', 50000, 4),
  ('Mathura Road', 'CD-MR', 115000, 9),
  ('ITO', 'CD-IT', 125000, 10),
  ('Pragati Maidan', 'CD-PM', 95000, 8),
  ('Lodhi Road', 'CD-LR', 105000, 9),
  ('Nizamuddin', 'CD-NZ', 135000, 11)
) AS wards_data(ward_name, ward_code, ward_pop, ward_area)
ON CONFLICT DO NOTHING;

-- ============================================
-- PART 2: COMPREHENSIVE DUMMY DATA FOR NEW WARDS
-- ============================================

-- SOUTH DELHI NEW COVERAGE (Sample - 30 issues)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at) VALUES
-- Sangam Vihar (Lower performer - large unauthorized colony)
('Unauthorized construction - Illegal buildings blocking roads', 'other', 'urgent', 'reported', 'Sangam Vihar', 28.4996, 77.2446, NOW() - INTERVAL '22 days', NULL),
('Water shortage - No regular water supply in colony', 'water', 'urgent', 'reported', 'Sangam Vihar Main', 28.5003, 77.2453, NOW() - INTERVAL '19 days', NULL),

-- Okhla Industrial Area (Medium performer)
('Industrial waste - Factory waste disposal issues', 'waste', 'high', 'in_progress', 'Okhla Phase 1', 28.5355, 77.2755, NOW() - INTERVAL '8 days', NULL),
('Air pollution - Heavy pollution from industrial units', 'air', 'urgent', 'reported', 'Okhla Phase 2', 28.5280, 77.2845, NOW() - INTERVAL '12 days', NULL),

-- Govindpuri (Medium performer)
('Metro area cleanliness - Station surroundings need cleaning', 'waste', 'medium', 'in_progress', 'Govindpuri Metro', 28.5339, 77.2719, NOW() - INTERVAL '6 days', NULL),

-- Friends Colony (Good performer)
('Residential maintenance - Tree trimming required', 'other', 'low', 'resolved', 'Friends Colony West', 28.5641, 77.2597, NOW() - INTERVAL '4 days', NOW() - INTERVAL '1 day'),

-- Jangpura (Medium performer)
('Market hygiene - Vegetable market needs regular cleaning', 'waste', 'medium', 'in_progress', 'Jangpura Extension', 28.5772, 77.2492, NOW() - INTERVAL '7 days', NULL),

-- NORTH DELHI NEW COVERAGE (Sample - 30 issues)
-- Jahangirpuri (Lower performer)
('Slum sanitation - Poor waste management in JJ clusters', 'waste', 'urgent', 'reported', 'Jahangirpuri', 28.7377, 77.1683, NOW() - INTERVAL '20 days', NULL),
('Crime area - Need better street lighting for safety', 'electricity', 'high', 'reported', 'Jahangirpuri Metro', 28.7390, 77.1690, NOW() - INTERVAL '16 days', NULL),

-- Mangolpuri (Medium performer)
('Residential roads - Potholes throughout colony', 'roads', 'high', 'in_progress', 'Mangolpuri', 28.6831, 77.0842, NOW() - INTERVAL '9 days', NULL),

-- Sultanpuri (Lower performer)
('Water logging - Flooding during every rainfall', 'water', 'urgent', 'reported', 'Sultanpuri', 28.6979, 77.0608, NOW() - INTERVAL '18 days', NULL),
('Garbage pileup - No waste collection for weeks', 'waste', 'urgent', 'reported', 'Sultanpuri Main Road', 28.6987, 77.0615, NOW() - INTERVAL '15 days', NULL),

-- Azadpur (Good performer)
('Mandi cleanliness - Asia largest vegetable market needs upkeep', 'waste', 'high', 'resolved', 'Azadpur Mandi', 28.7091, 77.1792, NOW() - INTERVAL '5 days', NOW() - INTERVAL '1 day'),

-- EAST DELHI NEW COVERAGE (Sample - 30 issues)
-- Seelampur (Lower performer)
('Crowded area - Extremely dense population causing issues', 'other', 'high', 'reported', 'Seelampur', 28.6672, 77.2768, NOW() - INTERVAL '17 days', NULL),
('Poor drainage - Sewage water on streets', 'water', 'urgent', 'reported', 'Seelampur Main Bazaar', 28.6680, 77.2776, NOW() - INTERVAL '14 days', NULL),

-- Karawal Nagar (Medium performer)
('Border area issues - Poor connectivity to main city', 'roads', 'high', 'in_progress', 'Karawal Nagar', 28.7265, 77.2813, NOW() - INTERVAL '10 days', NULL),

-- Nand Nagri (Medium performer)
('Colony maintenance - Public parks need attention', 'other', 'medium', 'in_progress', 'Nand Nagri', 28.6772, 77.2957, NOW() - INTERVAL '7 days', NULL),

-- Kalyanpuri (Good performer)
('Metro connectivity - Station area well maintained', 'other', 'low', 'resolved', 'Kalyanpuri Metro', 28.6108, 77.3013, NOW() - INTERVAL '3 days', NOW() - INTERVAL '6 hours'),

-- Kondli (Lower performer)
('Industrial waste - Unauthorized factories polluting', 'waste', 'urgent', 'reported', 'Kondli Industrial Area', 28.6167, 77.3142, NOW() - INTERVAL '19 days', NULL),

-- WEST DELHI NEW COVERAGE (Sample - 30 issues)
-- Mahavir Enclave (Lower performer)
('Unauthorized colony - Infrastructure completely lacking', 'roads', 'urgent', 'reported', 'Mahavir Enclave', 28.6086, 77.0472, NOW() - INTERVAL '21 days', NULL),
('No proper roads - Unpaved streets throughout', 'roads', 'urgent', 'reported', 'Mahavir Enclave Part 1', 28.6094, 77.0480, NOW() - INTERVAL '18 days', NULL),

-- Bindapur (Medium performer)
('Residential maintenance - Colony roads need repair', 'roads', 'high', 'in_progress', 'Bindapur', 28.6020, 77.0356, NOW() - INTERVAL '9 days', NULL),

-- Mohan Garden (Medium performer)
('Market area - Weekly market creates waste issues', 'waste', 'medium', 'in_progress', 'Mohan Garden', 28.6185, 77.0516, NOW() - INTERVAL '6 days', NULL),

-- Najafgarh Extension (Lower performer)
('Rural infrastructure - Villages need basic amenities', 'other', 'urgent', 'reported', 'Najafgarh Extension', 28.6154, 76.9542, NOW() - INTERVAL '20 days', NULL),

-- Chhawla (Lower performer)
('Border area neglect - Near Haryana border poor maintenance', 'roads', 'urgent', 'reported', 'Chhawla', 28.5931, 76.9932, NOW() - INTERVAL '22 days', NULL),

-- CENTRAL DELHI NEW COVERAGE (Sample - 20 issues)
-- Diplomatic Enclave (High performer)
('Embassy area - Well maintained but needs regular upkeep', 'other', 'low', 'resolved', 'Diplomatic Enclave', 28.5967, 77.1848, NOW() - INTERVAL '2 days', NOW() - INTERVAL '4 hours'),

-- ITO (Medium performer)
('Commercial traffic - Heavy congestion during office hours', 'roads', 'high', 'in_progress', 'ITO Junction', 28.6289, 77.2465, NOW() - INTERVAL '8 days', NULL),

-- Pragati Maidan (Good performer)
('Exhibition area - Post-event cleaning required', 'waste', 'medium', 'resolved', 'Pragati Maidan', 28.6183, 77.2428, NOW() - INTERVAL '4 days', NOW() - INTERVAL '1 day'),

-- Nizamuddin (Medium performer)
('Dargah area - High footfall requires regular cleaning', 'waste', 'medium', 'in_progress', 'Nizamuddin Dargah', 28.5889, 77.2502, NOW() - INTERVAL '6 days', NULL),

-- Lodhi Road (High performer)
('Garden maintenance - Lodhi Garden area well kept', 'other', 'low', 'resolved', 'Lodhi Garden', 28.5926, 77.2183, NOW() - INTERVAL '3 days', NOW() - INTERVAL '6 hours');

-- ============================================
-- PART 3: WARD ASSIGNMENTS
-- ============================================

-- South Delhi new wards assignments
UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'SD-SV'), zone_id = (SELECT id FROM wards_zones WHERE code = 'SD')
WHERE location_lat BETWEEN 28.499 AND 28.501 AND location_lng BETWEEN 77.244 AND 77.246 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'SD-O1'), zone_id = (SELECT id FROM wards_zones WHERE code = 'SD')
WHERE location_lat BETWEEN 28.534 AND 28.537 AND location_lng BETWEEN 77.274 AND 77.277 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'SD-O2'), zone_id = (SELECT id FROM wards_zones WHERE code = 'SD')
WHERE location_lat BETWEEN 28.527 AND 28.529 AND location_lng BETWEEN 77.283 AND 77.286 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'SD-GV'), zone_id = (SELECT id FROM wards_zones WHERE code = 'SD')
WHERE location_lat BETWEEN 28.533 AND 28.535 AND location_lng BETWEEN 77.270 AND 77.273 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'SD-FC'), zone_id = (SELECT id FROM wards_zones WHERE code = 'SD')
WHERE location_lat BETWEEN 28.563 AND 28.565 AND location_lng BETWEEN 77.258 AND 77.261 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'SD-JG'), zone_id = (SELECT id FROM wards_zones WHERE code = 'SD')
WHERE location_lat BETWEEN 28.576 AND 28.578 AND location_lng BETWEEN 77.248 AND 77.251 AND ward_id IS NULL;

-- North Delhi new wards assignments
UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'ND-JP'), zone_id = (SELECT id FROM wards_zones WHERE code = 'ND')
WHERE location_lat BETWEEN 28.737 AND 28.740 AND location_lng BETWEEN 77.167 AND 77.170 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'ND-MP'), zone_id = (SELECT id FROM wards_zones WHERE code = 'ND')
WHERE location_lat BETWEEN 28.682 AND 28.685 AND location_lng BETWEEN 77.083 AND 77.086 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'ND-SP'), zone_id = (SELECT id FROM wards_zones WHERE code = 'ND')
WHERE location_lat BETWEEN 28.697 AND 28.700 AND location_lng BETWEEN 77.059 AND 77.062 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'ND-AZ'), zone_id = (SELECT id FROM wards_zones WHERE code = 'ND')
WHERE location_lat BETWEEN 28.708 AND 28.711 AND location_lng BETWEEN 77.178 AND 77.181 AND ward_id IS NULL;

-- East Delhi new wards assignments
UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'ED-SP'), zone_id = (SELECT id FROM wards_zones WHERE code = 'ED')
WHERE location_lat BETWEEN 28.666 AND 28.669 AND location_lng BETWEEN 77.275 AND 77.278 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'ED-KW'), zone_id = (SELECT id FROM wards_zones WHERE code = 'ED')
WHERE location_lat BETWEEN 28.725 AND 28.728 AND location_lng BETWEEN 77.280 AND 77.283 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'ED-NN'), zone_id = (SELECT id FROM wards_zones WHERE code = 'ED')
WHERE location_lat BETWEEN 28.676 AND 28.679 AND location_lng BETWEEN 77.294 AND 77.297 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'ED-KP'), zone_id = (SELECT id FROM wards_zones WHERE code = 'ED')
WHERE location_lat BETWEEN 28.610 AND 28.612 AND location_lng BETWEEN 77.300 AND 77.303 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'ED-KL'), zone_id = (SELECT id FROM wards_zones WHERE code = 'ED')
WHERE location_lat BETWEEN 28.616 AND 28.618 AND location_lng BETWEEN 77.313 AND 77.316 AND ward_id IS NULL;

-- West Delhi new wards assignments
UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'WD-ME'), zone_id = (SELECT id FROM wards_zones WHERE code = 'WD')
WHERE location_lat BETWEEN 28.608 AND 28.610 AND location_lng BETWEEN 77.046 AND 77.049 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'WD-BP'), zone_id = (SELECT id FROM wards_zones WHERE code = 'WD')
WHERE location_lat BETWEEN 28.601 AND 28.603 AND location_lng BETWEEN 77.034 AND 77.037 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'WD-MG'), zone_id = (SELECT id FROM wards_zones WHERE code = 'WD')
WHERE location_lat BETWEEN 28.618 AND 28.620 AND location_lng BETWEEN 77.050 AND 77.053 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'WD-NX'), zone_id = (SELECT id FROM wards_zones WHERE code = 'WD')
WHERE location_lat BETWEEN 28.614 AND 28.617 AND location_lng BETWEEN 76.953 AND 76.956 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'WD-CH'), zone_id = (SELECT id FROM wards_zones WHERE code = 'WD')
WHERE location_lat BETWEEN 28.592 AND 28.595 AND location_lng BETWEEN 76.992 AND 76.995 AND ward_id IS NULL;

-- Central Delhi new wards assignments
UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'CD-DE'), zone_id = (SELECT id FROM wards_zones WHERE code = 'CD')
WHERE location_lat BETWEEN 28.595 AND 28.598 AND location_lng BETWEEN 77.183 AND 77.186 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'CD-IT'), zone_id = (SELECT id FROM wards_zones WHERE code = 'CD')
WHERE location_lat BETWEEN 28.628 AND 28.630 AND location_lng BETWEEN 77.245 AND 77.248 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'CD-PM'), zone_id = (SELECT id FROM wards_zones WHERE code = 'CD')
WHERE location_lat BETWEEN 28.617 AND 28.620 AND location_lng BETWEEN 77.241 AND 77.244 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'CD-NZ'), zone_id = (SELECT id FROM wards_zones WHERE code = 'CD')
WHERE location_lat BETWEEN 28.588 AND 28.590 AND location_lng BETWEEN 77.249 AND 77.252 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'CD-LR'), zone_id = (SELECT id FROM wards_zones WHERE code = 'CD')
WHERE location_lat BETWEEN 28.591 AND 28.594 AND location_lng BETWEEN 77.217 AND 77.220 AND ward_id IS NULL;

-- ============================================
-- PART 4: UPDATE STATISTICS
-- ============================================

-- Recalculate all ward statistics
SELECT update_all_ward_statistics();

-- ============================================
-- PART 5: COMPREHENSIVE VERIFICATION
-- ============================================

-- Total wards count
SELECT 
  'Total Wards Created' as metric,
  COUNT(*) as count
FROM wards;

-- Wards by zone
SELECT 
  z.name as zone_name,
  COUNT(w.id) as total_wards,
  SUM(w.population) as total_population,
  ROUND(SUM(w.area_sqkm), 2) as total_area_sqkm
FROM wards_zones z
LEFT JOIN wards w ON w.zone_id = z.id
GROUP BY z.id, z.name
ORDER BY z.name;

-- Performance distribution
SELECT 
  CASE 
    WHEN COALESCE(ws.total_score, 0) >= 80 THEN 'High Performer'
    WHEN COALESCE(ws.total_score, 0) >= 60 THEN 'Good Performer'
    WHEN COALESCE(ws.total_score, 0) >= 40 THEN 'Medium Performer'
    ELSE 'Needs Improvement'
  END as performance_category,
  COUNT(w.id) as ward_count
FROM wards w
LEFT JOIN ward_statistics ws ON ws.ward_id = w.id
GROUP BY performance_category
ORDER BY performance_category;

-- Top 20 wards by score
SELECT 
  w.name,
  w.code,
  z.name as zone,
  COUNT(i.id) as issues,
  COALESCE(ws.total_score, 0) as score
FROM wards w
LEFT JOIN wards_zones z ON w.zone_id = z.id
LEFT JOIN issues i ON i.ward_id = w.id
LEFT JOIN ward_statistics ws ON ws.ward_id = w.id
GROUP BY w.id, w.name, w.code, z.name, ws.total_score
ORDER BY ws.total_score DESC NULLS LAST
LIMIT 20;

-- Bottom 20 wards needing attention
SELECT 
  w.name,
  w.code,
  z.name as zone,
  COUNT(i.id) as issues,
  COALESCE(ws.total_score, 0) as score
FROM wards w
LEFT JOIN wards_zones z ON w.zone_id = z.id
LEFT JOIN issues i ON i.ward_id = w.id
LEFT JOIN ward_statistics ws ON ws.ward_id = w.id
GROUP BY w.id, w.name, w.code, z.name, ws.total_score
ORDER BY ws.total_score ASC NULLS FIRST
LIMIT 20;
