-- Add More Wards to Cover Delhi Completely
-- This adds 25 more wards (10 per zone) for better coverage

-- Additional South Delhi wards
INSERT INTO wards (zone_id, name, code, population, area_sqkm)
SELECT 
  (SELECT id FROM wards_zones WHERE code = 'SD'),
  ward_name,
  ward_code,
  ward_pop,
  ward_area
FROM (VALUES
  ('Vasant Vihar', 'SD-VV', 160000, 14),
  ('Defence Colony', 'SD-DC', 140000, 12),
  ('Lajpat Nagar', 'SD-LN', 190000, 16),
  ('Kalkaji', 'SD-KK', 210000, 19),
  ('Nehru Place', 'SD-NP', 130000, 11),
  ('R.K. Puram', 'SD-RK', 170000, 15),
  ('Chittaranjan Park', 'SD-CR', 150000, 13),
  ('Safdarjung', 'SD-SJ', 120000, 10),
  ('Green Park', 'SD-GP', 110000, 9),
  ('Vasant Kunj', 'SD-VK', 200000, 21)
) AS wards_data(ward_name, ward_code, ward_pop, ward_area)
ON CONFLICT (code) DO NOTHING;

-- Additional North Delhi wards
INSERT INTO wards (zone_id, name, code, population, area_sqkm)
SELECT 
  (SELECT id FROM wards_zones WHERE code = 'ND'),
  ward_name,
  ward_code,
  ward_pop,
  ward_area
FROM (VALUES
  ('Shalimar Bagh', 'ND-SB', 280000, 22),
  ('Narela', 'ND-NR', 320000, 45),
  ('Bawana', 'ND-BW', 180000, 30),
  ('Alipur', 'ND-AP', 150000, 28),
  ('Keshav Puram', 'ND-KP', 240000, 19),
  ('Ashok Vihar', 'ND-AV', 260000, 21),
  ('Sadar Bazaar', 'ND-SZ', 220000, 16),
  ('Mukherjee Nagar', 'ND-MN', 200000, 14),
  ('Tri Nagar', 'ND-TN', 190000, 13),
  ('Kamla Nagar', 'ND-KN', 170000, 12)
) AS wards_data(ward_name, ward_code, ward_pop, ward_area)
ON CONFLICT (code) DO NOTHING;

-- Additional East Delhi wards
INSERT INTO wards (zone_id, name, code, population, area_sqkm)
SELECT 
  (SELECT id FROM wards_zones WHERE code = 'ED'),
  ward_name,
  ward_code,
  ward_pop,
  ward_area
FROM (VALUES
  ('Vivek Vihar', 'ED-VV', 190000, 11),
  ('Gandhi Nagar', 'ED-GN', 230000, 13),
  ('Krishna Nagar', 'ED-KN', 220000, 12),
  ('Patparganj', 'ED-PP', 240000, 14),
  ('Kondli', 'ED-KD', 200000, 16),
  ('Kalyanpuri', 'ED-KP', 180000, 10),
  ('Mandawali', 'ED-MD', 210000, 11),
  ('Geeta Colony', 'ED-GC', 160000, 9),
  ('Yamuna Vihar', 'ED-YV', 250000, 18),
  ('Seelampur', 'ED-SP', 270000, 15)
) AS wards_data(ward_name, ward_code, ward_pop, ward_area)
ON CONFLICT (code) DO NOTHING;

-- Additional West Delhi wards
INSERT INTO wards (zone_id, name, code, population, area_sqkm)
SELECT 
  (SELECT id FROM wards_zones WHERE code = 'WD'),
  ward_name,
  ward_code,
  ward_pop,
  ward_area
FROM (VALUES
  ('Vikaspuri', 'WD-VP', 270000, 20),
  ('Uttam Nagar', 'WD-UN', 350000, 30),
  ('Najafgarh', 'WD-NJ', 400000, 50),
  ('Moti Nagar', 'WD-MN', 190000, 14),
  ('Kirti Nagar', 'WD-KN', 160000, 13),
  ('Paschim Vihar', 'WD-PV', 280000, 23),
  ('Punjabi Bagh', 'WD-PB', 240000, 18),
  ('Naraina', 'WD-NR', 150000, 12),
  ('Hari Nagar', 'WD-HN', 200000, 16),
  ('Mayapuri', 'WD-MP', 170000, 14)
) AS wards_data(ward_name, ward_code, ward_pop, ward_area)
ON CONFLICT (code) DO NOTHING;

-- Additional Central Delhi wards
INSERT INTO wards (zone_id, name, code, population, area_sqkm)
SELECT 
  (SELECT id FROM wards_zones WHERE code = 'CD'),
  ward_name,
  ward_code,
  ward_pop,
  ward_area
FROM (VALUES
  ('Jama Masjid', 'CD-JM', 110000, 4),
  ('Kashmere Gate', 'CD-KG', 100000, 3),
  ('Sadar Paharganj', 'CD-SP', 130000, 5),
  ('Motia Khan', 'CD-MK', 95000, 3),
  ('Rajinder Nagar', 'CD-RN', 140000, 6),
  ('Patel Chowk', 'CD-PC', 80000, 2),
  ('Bengali Market', 'CD-BM', 90000, 3),
  ('Barakhamba', 'CD-BK', 70000, 2),
  ('Mandi House', 'CD-MH', 85000, 3),
  ('India Gate', 'CD-IG', 60000, 4)
) AS wards_data(ward_name, ward_code, ward_pop, ward_area)
ON CONFLICT (code) DO NOTHING;

-- Update statistics
SELECT update_all_ward_statistics();

-- Display all wards by zone
SELECT 
  z.name as zone_name,
  COUNT(w.id) as total_wards,
  SUM(w.population) as total_population,
  SUM(w.area_sqkm) as total_area
FROM wards_zones z
LEFT JOIN wards w ON w.zone_id = z.id
GROUP BY z.id, z.name
ORDER BY z.name;
