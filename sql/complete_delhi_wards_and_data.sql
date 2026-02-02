-- Complete Delhi Ward Wars Coverage - 50 Additional Wards + Dummy Data
-- This expands from 25 to 75 total wards across all zones

-- ============================================
-- PART 1: ADD 50 MORE WARDS (10 per zone)
-- ============================================

-- Additional South Delhi wards (10 more)
INSERT INTO wards (zone_id, name, code, population, area_sqkm)
SELECT 
  (SELECT id FROM wards_zones WHERE code = 'SD'),
  ward_name,
  ward_code,
  ward_pop,
  ward_area
FROM (VALUES
  ('Chittaranjan Park', 'SD-CR', 150000, 13),
  ('Safdarjung Enclave', 'SD-SJ', 120000, 10),
  ('Green Park', 'SD-GP', 110000, 9),
  ('Malviya Nagar', 'SD-MN', 180000, 15),
  ('Mehrauli', 'SD-ME', 160000, 18),
  ('Chattarpur', 'SD-CP', 140000, 22),
  ('Lado Sarai', 'SD-LS', 90000, 7),
  ('Munirka', 'SD-MU', 105000, 8),
  ('Hamdard Nagar', 'SD-HN', 95000, 6),
  ('Tughlakabad', 'SD-TG', 130000, 20)
) AS wards_data(ward_name, ward_code, ward_pop, ward_area)
ON CONFLICT DO NOTHING;

-- Additional North Delhi wards (10 more)
INSERT INTO wards (zone_id, name, code, population, area_sqkm)
SELECT 
  (SELECT id FROM wards_zones WHERE code = 'ND'),
  ward_name,
  ward_code,
  ward_pop,
  ward_area
FROM (VALUES
  ('Bawana', 'ND-BW', 180000, 30),
  ('Alipur', 'ND-AP', 150000, 28),
  ('Keshav Puram', 'ND-KP', 240000, 19),
  ('Sadar Bazaar', 'ND-SZ', 220000, 16),
  ('Tri Nagar', 'ND-TN', 190000, 13),
  ('Kamla Nagar', 'ND-KN', 170000, 12),
  ('Civil Lines', 'ND-CL', 130000, 11),
  ('Wazirabad', 'ND-WB', 160000, 25),
  ('Burari', 'ND-BR', 140000, 22),
  ('Timarpur', 'ND-TP', 155000, 14)
) AS wards_data(ward_name, ward_code, ward_pop, ward_area)
ON CONFLICT DO NOTHING;

-- Additional East Delhi wards (10 more)
INSERT INTO wards (zone_id, name, code, population, area_sqkm)
SELECT 
  (SELECT id FROM wards_zones WHERE code = 'ED'),
  ward_name,
  ward_code,
  ward_pop,
  ward_area
FROM (VALUES
  ('Gandhi Nagar', 'ED-GN', 210000, 17),
  ('Krishna Nagar', 'ED-KN', 195000, 15),
  ('Mayur Vihar', 'ED-MV', 220000, 19),
  ('Geeta Colony', 'ED-GC', 180000, 14),
  ('Dilshad Garden', 'ED-DG', 200000, 21),
  ('Mandawali', 'ED-MD', 170000, 13),
  ('Anand Vihar', 'ED-AV', 160000, 12),
  ('IP Extension', 'ED-IP', 140000, 10),
  ('Karkardooma', 'ED-KD', 150000, 11),
  ('Trilokpuri', 'ED-TL', 185000, 16)
) AS wards_data(ward_name, ward_code, ward_pop, ward_area)
ON CONFLICT DO NOTHING;

-- Additional West Delhi wards (10 more)
INSERT INTO wards (zone_id, name, code, population, area_sqkm)
SELECT 
  (SELECT id FROM wards_zones WHERE code = 'WD'),
  ward_name,
  ward_code,
  ward_pop,
  ward_area
FROM (VALUES
  ('Vikaspuri', 'WD-VK', 230000, 20),
  ('Tilak Nagar', 'WD-TN', 200000, 17),
  ('Subhash Nagar', 'WD-SN', 180000, 15),
  ('Moti Nagar', 'WD-MN', 190000, 16),
  ('Mayapuri', 'WD-MP', 160000, 18),
  ('Nangloi', 'WD-NL', 210000, 25),
  ('Mundka', 'WD-MK', 140000, 28),
  ('Palam', 'WD-PL', 150000, 22),
  ('Najafgarh', 'WD-NJ', 170000, 35),
  ('Dwarka Mor', 'WD-DM', 120000, 10)
) AS wards_data(ward_name, ward_code, ward_pop, ward_area)
ON CONFLICT DO NOTHING;

-- Additional Central Delhi wards (10 more)
INSERT INTO wards (zone_id, name, code, population, area_sqkm)
SELECT 
  (SELECT id FROM wards_zones WHERE code = 'CD'),
  ward_name,
  ward_code,
  ward_pop,
  ward_area
FROM (VALUES
  ('Daryaganj', 'CD-DG', 140000, 9),
  ('Paharganj', 'CD-PG', 160000, 11),
  ('Rajendra Place', 'CD-RP', 130000, 8),
  ('Patel Nagar', 'CD-PN', 150000, 10),
  ('Mandi House', 'CD-MH', 110000, 7),
  ('Barakhamba', 'CD-BK', 95000, 6),
  ('Darya Ganj', 'CD-DY', 125000, 8),
  ('Sarai Rohilla', 'CD-SR', 135000, 9),
  ('Dev Nagar', 'CD-DN', 145000, 10),
  ('Rajinder Nagar', 'CD-RN', 120000, 8)
) AS wards_data(ward_name, ward_code, ward_pop, ward_area)
ON CONFLICT DO NOTHING;

-- ============================================
-- PART 2: COMPREHENSIVE DUMMY DATA FOR ALL NEW WARDS
-- ============================================

-- SOUTH DELHI NEW WARDS DATA

-- Chittaranjan Park (Medium-High performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at) VALUES
('Market cleaning needed - Weekly market area extremely dirty', 'waste', 'medium', 'resolved', 'CR Park Market', 28.5437, 77.2501, NOW() - INTERVAL '5 days', NOW() - INTERVAL '1 day'),
('Potholes on main road - Multiple potholes causing traffic issues', 'roads', 'high', 'in_progress', 'CR Park Main Road', 28.5445, 77.2510, NOW() - INTERVAL '7 days', NULL);

-- Safdarjung Enclave (Good performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at) VALUES
('Tree branches blocking view - Overgrown trees need trimming', 'other', 'low', 'resolved', 'Safdarjung Enclave', 28.5589, 77.1950, NOW() - INTERVAL '4 days', NOW() - INTERVAL '1 day');

-- Green Park (High performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at) VALUES
('Metro station cleanliness - Station area needs regular cleaning', 'waste', 'low', 'resolved', 'Green Park Metro', 28.5597, 77.2068, NOW() - INTERVAL '3 days', NOW() - INTERVAL '6 hours');

-- Malviya Nagar (Medium performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at) VALUES
('Drainage problem - Water accumulation during rain', 'water', 'high', 'in_progress', 'Malviya Nagar Main', 28.5283, 77.2053, NOW() - INTERVAL '8 days', NULL),
('Street vendors - Unauthorized vendors blocking footpath', 'other', 'medium', 'acknowledged', 'Malviya Nagar Market', 28.5290, 77.2060, NOW() - INTERVAL '6 days', NULL);

-- Mehrauli (Lower performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at) VALUES
('Heritage site maintenance - Poor upkeep of historical monuments', 'other', 'medium', 'reported', 'Qutub Minar Area', 28.5244, 77.1855, NOW() - INTERVAL '15 days', NULL),
('Tourist area cleanliness - Heavy littering in tourist zones', 'waste', 'high', 'reported', 'Mehrauli Archaeological Park', 28.5250, 77.1862, NOW() - INTERVAL '12 days', NULL);

-- Chattarpur (Lower performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at) VALUES
('Rural area sanitation - Poor waste management in villages', 'waste', 'urgent', 'reported', 'Chattarpur Village', 28.5065, 77.1750, NOW() - INTERVAL '18 days', NULL),
('Road condition - Unpaved roads in residential areas', 'roads', 'high', 'reported', 'Chattarpur Main', 28.5072, 77.1758, NOW() - INTERVAL '14 days', NULL);

-- Lado Sarai (Medium performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at) VALUES
('PG area issues - Multiple PGs causing parking problems', 'roads', 'medium', 'in_progress', 'Lado Sarai Main', 28.5268, 77.1983, NOW() - INTERVAL '6 days', NULL);

-- Munirka (Medium performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at) VALUES
('Student area cleaning - University area needs maintenance', 'waste', 'medium', 'in_progress', 'Munirka Village', 28.5586, 77.1672, NOW() - INTERVAL '7 days', NULL);

-- Hamdard Nagar (Good performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at) VALUES
('Residential maintenance - Society parks need upkeep', 'other', 'low', 'resolved', 'Hamdard Nagar', 28.5406, 77.2289, NOW() - INTERVAL '4 days', NOW() - INTERVAL '1 day');

-- Tughlakabad (Lower performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at) VALUES
('Fort area littering - Historical site covered in garbage', 'waste', 'urgent', 'reported', 'Tughlakabad Fort', 28.5106, 77.2575, NOW() - INTERVAL '20 days', NULL),
('No street lights - Dark roads creating safety issues', 'electricity', 'high', 'reported', 'Tughlakabad Village', 28.5113, 77.2583, NOW() - INTERVAL '16 days', NULL);

-- NORTH DELHI NEW WARDS DATA

-- Bawana (Lower performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at) VALUES
('Industrial waste dumping - Factories dumping waste illegally', 'waste', 'urgent', 'reported', 'Bawana Industrial Area', 28.7953, 77.0402, NOW() - INTERVAL '22 days', NULL),
('Air pollution - Heavy smog from industrial units', 'air', 'urgent', 'reported', 'Bawana Main Road', 28.7960, 77.0410, NOW() - INTERVAL '19 days', NULL);

-- Alipur (Medium performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at) VALUES
('Rural infrastructure - Poor road conditions in villages', 'roads', 'high', 'in_progress', 'Alipur Village', 28.7996, 77.1357, NOW() - INTERVAL '9 days', NULL);

-- Keshav Puram (Medium performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at) VALUES
('Market congestion - Overcrowded market causing traffic jams', 'roads', 'medium', 'in_progress', 'Keshav Puram Market', 28.6779, 77.1638, NOW() - INTERVAL '7 days', NULL),
('Waste collection delays - Garbage not picked up regularly', 'waste', 'high', 'acknowledged', 'Keshav Puram Block', 28.6786, 77.1645, NOW() - INTERVAL '6 days', NULL);

-- Sadar Bazaar (Medium-High performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at) VALUES
('Wholesale market waste - Commercial waste overwhelming system', 'waste', 'high', 'resolved', 'Sadar Bazaar', 28.6582, 77.2146, NOW() - INTERVAL '5 days', NOW() - INTERVAL '1 day');

-- Tri Nagar (Medium performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at) VALUES
('Parking shortage - Insufficient parking in residential area', 'roads', 'medium', 'in_progress', 'Tri Nagar Main', 28.6969, 77.1464, NOW() - INTERVAL '8 days', NULL);

-- Kamla Nagar (Good performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at) VALUES
('University area maintenance - Student hub needs better upkeep', 'waste', 'medium', 'resolved', 'Kamla Nagar Market', 28.6815, 77.2068, NOW() - INTERVAL '4 days', NOW() - INTERVAL '1 day');

-- Civil Lines (High performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at) VALUES
('Heritage preservation - Colonial buildings need maintenance', 'other', 'low', 'resolved', 'Civil Lines Area', 28.6933, 77.2264, NOW() - INTERVAL '3 days', NOW() - INTERVAL '6 hours');

-- Wazirabad (Lower performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at) VALUES
('River pollution - Yamuna bank heavily polluted', 'water', 'urgent', 'reported', 'Wazirabad Barrage', 28.7189, 77.2480, NOW() - INTERVAL '25 days', NULL),
('Slum sanitation - Poor hygiene in riverside settlements', 'waste', 'urgent', 'reported', 'Wazirabad Village', 28.7196, 77.2488, NOW() - INTERVAL '21 days', NULL);

-- Burari (Medium performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at) VALUES
('Agricultural waste - Crop burning causing air pollution', 'air', 'high', 'in_progress', 'Burari Village', 28.7431, 77.1984, NOW() - INTERVAL '10 days', NULL);

-- Timarpur (Medium performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at) VALUES
('Residential roads - Narrow lanes need widening', 'roads', 'medium', 'in_progress', 'Timarpur Colony', 28.7191, 77.2195, NOW() - INTERVAL '8 days', NULL);

-- EAST DELHI NEW WARDS DATA

-- Gandhi Nagar (Medium performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at) VALUES
('Market hygiene - Food market needs regular cleaning', 'waste', 'high', 'in_progress', 'Gandhi Nagar Market', 28.6621, 77.2695, NOW() - INTERVAL '7 days', NULL),
('Traffic management - Congestion during peak hours', 'roads', 'medium', 'acknowledged', 'Gandhi Nagar Main Road', 28.6628, 77.2703, NOW() - INTERVAL '6 days', NULL);

-- Krishna Nagar (Medium performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at) VALUES
('Street repairs needed - Multiple potholes and uneven roads', 'roads', 'high', 'in_progress', 'Krishna Nagar Main', 28.6677, 77.2775, NOW() - INTERVAL '8 days', NULL);

-- Mayur Vihar (Good performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at) VALUES
('Phase connectivity - Better roads between phases needed', 'roads', 'medium', 'resolved', 'Mayur Vihar Phase 1', 28.6074, 77.2960, NOW() - INTERVAL '5 days', NOW() - INTERVAL '1 day');

-- Geeta Colony (Medium performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at) VALUES
('Yamuna floodplain - Encroachment causing drainage issues', 'water', 'high', 'in_progress', 'Geeta Colony', 28.6468, 77.2803, NOW() - INTERVAL '9 days', NULL);

-- Dilshad Garden (Lower performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at) VALUES
('Border area neglect - Poor infrastructure maintenance', 'roads', 'urgent', 'reported', 'Dilshad Garden', 28.6788, 77.3178, NOW() - INTERVAL '17 days', NULL),
('Waste burning - Open burning of garbage common', 'air', 'high', 'reported', 'Dilshad Garden Main', 28.6795, 77.3186, NOW() - INTERVAL '14 days', NULL);

-- Mandawali (Medium performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at) VALUES
('Residential parking - Shortage of parking spaces', 'roads', 'medium', 'in_progress', 'Mandawali Area', 28.6307, 77.2975, NOW() - INTERVAL '7 days', NULL);

-- Anand Vihar (Good performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at) VALUES
('ISBT area cleanliness - Bus terminal surroundings dirty', 'waste', 'high', 'resolved', 'Anand Vihar ISBT', 28.6469, 77.3158, NOW() - INTERVAL '4 days', NOW() - INTERVAL '1 day');

-- IP Extension (Medium performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at) VALUES
('Residential maintenance - Society parks need attention', 'other', 'low', 'in_progress', 'IP Extension', 28.6337, 77.2807, NOW() - INTERVAL '8 days', NULL);

-- Karkardooma (Medium performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at) VALUES
('Court complex traffic - Heavy congestion near courts', 'roads', 'high', 'in_progress', 'Karkardooma Courts', 28.6494, 77.3014, NOW() - INTERVAL '9 days', NULL);

-- Trilokpuri (Lower performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at) VALUES
('Colony sanitation - Poor waste management in blocks', 'waste', 'urgent', 'reported', 'Trilokpuri Block', 28.6106, 77.3068, NOW() - INTERVAL '18 days', NULL),
('Power supply - Frequent outages affecting residents', 'electricity', 'high', 'reported', 'Trilokpuri Main', 28.6113, 77.3076, NOW() - INTERVAL '15 days', NULL);

-- WEST DELHI NEW WARDS DATA

-- Vikaspuri (Good performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at) VALUES
('District park maintenance - Parks need regular upkeep', 'other', 'low', 'resolved', 'Vikaspuri District Park', 28.6420, 77.0625, NOW() - INTERVAL '4 days', NOW() - INTERVAL '1 day'),
('Market cleanliness - Weekly market creates mess', 'waste', 'medium', 'resolved', 'Vikaspuri Market', 28.6428, 77.0633, NOW() - INTERVAL '5 days', NOW() - INTERVAL '2 days');

-- Tilak Nagar (Medium performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at) VALUES
('Metro station congestion - Overcrowding during peak hours', 'roads', 'medium', 'in_progress', 'Tilak Nagar Metro', 28.6419, 77.0941, NOW() - INTERVAL '7 days', NULL);

-- Subhash Nagar (Medium performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at) VALUES
('Residential roads - Potholes on internal roads', 'roads', 'high', 'in_progress', 'Subhash Nagar', 28.6396, 77.1112, NOW() - INTERVAL '8 days', NULL);

-- Moti Nagar (Medium performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at) VALUES
('Industrial area pollution - Factories causing air quality issues', 'air', 'high', 'in_progress', 'Moti Nagar Industrial Area', 28.6586, 77.1045, NOW() - INTERVAL '9 days', NULL);

-- Mayapuri (Lower performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at) VALUES
('Scrap market waste - Metal scrap causing environmental issues', 'waste', 'urgent', 'reported', 'Mayapuri Scrap Market', 28.6372, 77.1213, NOW() - INTERVAL '20 days', NULL),
('Water contamination - Industrial waste in water supply', 'water', 'urgent', 'reported', 'Mayapuri Industrial', 28.6380, 77.1221, NOW() - INTERVAL '17 days', NULL);

-- Nangloi (Lower performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at) VALUES
('Urban village issues - Poor infrastructure in old village', 'roads', 'urgent', 'reported', 'Nangloi Village', 28.6822, 77.0671, NOW() - INTERVAL '19 days', NULL),
('Drainage system - Waterlogging during monsoons', 'water', 'high', 'reported', 'Nangloi Main Road', 28.6830, 77.0679, NOW() - INTERVAL '16 days', NULL);

-- Mundka (Lower performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at) VALUES
('Border area neglect - Haryana border area poorly maintained', 'roads', 'urgent', 'reported', 'Mundka Border', 28.6808, 77.0362, NOW() - INTERVAL '23 days', NULL);

-- Palam (Medium performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at) VALUES
('Airport vicinity - Noise pollution from flights', 'other', 'medium', 'in_progress', 'Palam Village', 28.5538, 77.0925, NOW() - INTERVAL '8 days', NULL);

-- Najafgarh (Lower performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at) VALUES
('Rural sanitation - Villages lack proper waste management', 'waste', 'urgent', 'reported', 'Najafgarh Town', 28.6093, 76.9798, NOW() - INTERVAL '21 days', NULL),
('Drainage lake pollution - Historic lake heavily polluted', 'water', 'urgent', 'reported', 'Najafgarh Lake', 28.6100, 76.9806, NOW() - INTERVAL '18 days', NULL);

-- Dwarka Mor (Medium performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at) VALUES
('Junction traffic - Heavy traffic at major crossing', 'roads', 'high', 'in_progress', 'Dwarka Mor Junction', 28.5924, 77.0608, NOW() - INTERVAL '7 days', NULL);

-- CENTRAL DELHI NEW WARDS DATA

-- Daryaganj (Medium performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at) VALUES
('Book market cleanliness - Sunday book market creates litter', 'waste', 'medium', 'in_progress', 'Daryaganj Book Market', 28.6433, 77.2442, NOW() - INTERVAL '6 days', NULL);

-- Paharganj (Medium performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at) VALUES
('Backpacker area hygiene - Tourist area needs better sanitation', 'waste', 'high', 'in_progress', 'Paharganj Main Bazaar', 28.6448, 77.2128, NOW() - INTERVAL '7 days', NULL),
('Narrow lanes - Congested streets causing traffic issues', 'roads', 'medium', 'acknowledged', 'Paharganj', 28.6455, 77.2136, NOW() - INTERVAL '6 days', NULL);

-- Rajendra Place (Good performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at) VALUES
('Commercial complex - Office area needs regular cleaning', 'waste', 'medium', 'resolved', 'Rajendra Place', 28.6425, 77.1831, NOW() - INTERVAL '4 days', NOW() - INTERVAL '1 day');

-- Patel Nagar (Medium performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at) VALUES
('Market maintenance - Shopping area requires upkeep', 'waste', 'medium', 'in_progress', 'Patel Nagar Market', 28.6509, 77.1654, NOW() - INTERVAL '7 days', NULL);

-- Mandi House (Good performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at) VALUES
('Cultural hub maintenance - Theatre complex area needs attention', 'other', 'low', 'resolved', 'Mandi House Circle', 28.6256, 77.2348, NOW() - INTERVAL '3 days', NOW() - INTERVAL '6 hours');

-- Barakhamba (High performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at) VALUES
('Office district cleanliness - High-rise area well maintained', 'waste', 'low', 'resolved', 'Barakhamba Road', 28.6282, 77.2202, NOW() - INTERVAL '2 days', NOW() - INTERVAL '4 hours');

-- Darya Ganj (Medium performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at) VALUES
('Old city infrastructure - Heritage area roads need repair', 'roads', 'high', 'in_progress', 'Darya Ganj', 28.6469, 77.2395, NOW() - INTERVAL '8 days', NULL);

-- Sarai Rohilla (Medium performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at) VALUES
('Railway colony maintenance - Residential colony needs upkeep', 'other', 'medium', 'in_progress', 'Sarai Rohilla', 28.6664, 77.1894, NOW() - INTERVAL '7 days', NULL);

-- Dev Nagar (Medium performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at) VALUES
('Residential parking - Limited parking in colony', 'roads', 'medium', 'in_progress', 'Dev Nagar', 28.6581, 77.1623, NOW() - INTERVAL '6 days', NULL);

-- Rajinder Nagar (Good performer)
INSERT INTO issues (description, category, severity, status, location, location_lat, location_lng, created_at, resolved_at) VALUES
('Coaching hub cleanliness - Student area well maintained', 'waste', 'low', 'resolved', 'Rajinder Nagar', 28.6433, 77.1778, NOW() - INTERVAL '4 days', NOW() - INTERVAL '1 day');

-- ============================================
-- PART 3: WARD ASSIGNMENTS FOR NEW ISSUES
-- ============================================

-- South Delhi new wards
UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'SD-CR'), zone_id = (SELECT id FROM wards_zones WHERE code = 'SD')
WHERE location_lat BETWEEN 28.543 AND 28.545 AND location_lng BETWEEN 77.249 AND 77.252 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'SD-SJ'), zone_id = (SELECT id FROM wards_zones WHERE code = 'SD')
WHERE location_lat BETWEEN 28.558 AND 28.560 AND location_lng BETWEEN 77.194 AND 77.196 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'SD-GP'), zone_id = (SELECT id FROM wards_zones WHERE code = 'SD')
WHERE location_lat BETWEEN 28.559 AND 28.561 AND location_lng BETWEEN 77.205 AND 77.208 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'SD-MN'), zone_id = (SELECT id FROM wards_zones WHERE code = 'SD')
WHERE location_lat BETWEEN 28.527 AND 28.530 AND location_lng BETWEEN 77.204 AND 77.207 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'SD-ME'), zone_id = (SELECT id FROM wards_zones WHERE code = 'SD')
WHERE location_lat BETWEEN 28.523 AND 28.526 AND location_lng BETWEEN 77.184 AND 77.187 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'SD-CP'), zone_id = (SELECT id FROM wards_zones WHERE code = 'SD')
WHERE location_lat BETWEEN 28.505 AND 28.508 AND location_lng BETWEEN 77.174 AND 77.177 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'SD-LS'), zone_id = (SELECT id FROM wards_zones WHERE code = 'SD')
WHERE location_lat BETWEEN 28.526 AND 28.528 AND location_lng BETWEEN 77.197 AND 77.199 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'SD-MU'), zone_id = (SELECT id FROM wards_zones WHERE code = 'SD')
WHERE location_lat BETWEEN 28.557 AND 28.560 AND location_lng BETWEEN 77.166 AND 77.168 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'SD-HN'), zone_id = (SELECT id FROM wards_zones WHERE code = 'SD')
WHERE location_lat BETWEEN 28.539 AND 28.542 AND location_lng BETWEEN 77.227 AND 77.230 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'SD-TG'), zone_id = (SELECT id FROM wards_zones WHERE code = 'SD')
WHERE location_lat BETWEEN 28.509 AND 28.512 AND location_lng BETWEEN 77.256 AND 77.259 AND ward_id IS NULL;

-- North Delhi new wards
UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'ND-BW'), zone_id = (SELECT id FROM wards_zones WHERE code = 'ND')
WHERE location_lat BETWEEN 28.794 AND 28.797 AND location_lng BETWEEN 77.039 AND 77.042 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'ND-AP'), zone_id = (SELECT id FROM wards_zones WHERE code = 'ND')
WHERE location_lat BETWEEN 28.798 AND 28.801 AND location_lng BETWEEN 77.134 AND 77.137 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'ND-KP'), zone_id = (SELECT id FROM wards_zones WHERE code = 'ND')
WHERE location_lat BETWEEN 28.677 AND 28.680 AND location_lng BETWEEN 77.163 AND 77.166 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'ND-SZ'), zone_id = (SELECT id FROM wards_zones WHERE code = 'ND')
WHERE location_lat BETWEEN 28.657 AND 28.660 AND location_lng BETWEEN 77.213 AND 77.216 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'ND-TN'), zone_id = (SELECT id FROM wards_zones WHERE code = 'ND')
WHERE location_lat BETWEEN 28.696 AND 28.698 AND location_lng BETWEEN 77.145 AND 77.148 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'ND-KN'), zone_id = (SELECT id FROM wards_zones WHERE code = 'ND')
WHERE location_lat BETWEEN 28.680 AND 28.683 AND location_lng BETWEEN 77.205 AND 77.208 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'ND-CL'), zone_id = (SELECT id FROM wards_zones WHERE code = 'ND')
WHERE location_lat BETWEEN 28.692 AND 28.695 AND location_lng BETWEEN 77.225 AND 77.228 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'ND-WB'), zone_id = (SELECT id FROM wards_zones WHERE code = 'ND')
WHERE location_lat BETWEEN 28.718 AND 28.721 AND location_lng BETWEEN 77.247 AND 77.250 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'ND-BR'), zone_id = (SELECT id FROM wards_zones WHERE code = 'ND')
WHERE location_lat BETWEEN 28.742 AND 28.745 AND location_lng BETWEEN 77.197 AND 77.200 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'ND-TP'), zone_id = (SELECT id FROM wards_zones WHERE code = 'ND')
WHERE location_lat BETWEEN 28.718 AND 28.721 AND location_lng BETWEEN 77.218 AND 77.221 AND ward_id IS NULL;

-- East Delhi new wards
UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'ED-GN'), zone_id = (SELECT id FROM wards_zones WHERE code = 'ED')
WHERE location_lat BETWEEN 28.661 AND 28.664 AND location_lng BETWEEN 77.268 AND 77.271 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'ED-KN'), zone_id = (SELECT id FROM wards_zones WHERE code = 'ED')
WHERE location_lat BETWEEN 28.667 AND 28.669 AND location_lng BETWEEN 77.276 AND 77.279 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'ED-MV'), zone_id = (SELECT id FROM wards_zones WHERE code = 'ED')
WHERE location_lat BETWEEN 28.606 AND 28.609 AND location_lng BETWEEN 77.295 AND 77.297 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'ED-GC'), zone_id = (SELECT id FROM wards_zones WHERE code = 'ED')
WHERE location_lat BETWEEN 28.646 AND 28.648 AND location_lng BETWEEN 77.279 AND 77.282 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'ED-DG'), zone_id = (SELECT id FROM wards_zones WHERE code = 'ED')
WHERE location_lat BETWEEN 28.678 AND 28.680 AND location_lng BETWEEN 77.316 AND 77.319 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'ED-MD'), zone_id = (SELECT id FROM wards_zones WHERE code = 'ED')
WHERE location_lat BETWEEN 28.630 AND 28.632 AND location_lng BETWEEN 77.296 AND 77.299 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'ED-AV'), zone_id = (SELECT id FROM wards_zones WHERE code = 'ED')
WHERE location_lat BETWEEN 28.646 AND 28.648 AND location_lng BETWEEN 77.314 AND 77.317 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'ED-IP'), zone_id = (SELECT id FROM wards_zones WHERE code = 'ED')
WHERE location_lat BETWEEN 28.633 AND 28.635 AND location_lng BETWEEN 77.279 AND 77.282 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'ED-KD'), zone_id = (SELECT id FROM wards_zones WHERE code = 'ED')
WHERE location_lat BETWEEN 28.648 AND 28.651 AND location_lng BETWEEN 77.300 AND 77.303 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'ED-TL'), zone_id = (SELECT id FROM wards_zones WHERE code = 'ED')
WHERE location_lat BETWEEN 28.610 AND 28.612 AND location_lng BETWEEN 77.305 AND 77.308 AND ward_id IS NULL;

-- West Delhi new wards
UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'WD-VK'), zone_id = (SELECT id FROM wards_zones WHERE code = 'WD')
WHERE location_lat BETWEEN 28.641 AND 28.644 AND location_lng BETWEEN 77.061 AND 77.064 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'WD-TN'), zone_id = (SELECT id FROM wards_zones WHERE code = 'WD')
WHERE location_lat BETWEEN 28.641 AND 28.643 AND location_lng BETWEEN 77.093 AND 77.095 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'WD-SN'), zone_id = (SELECT id FROM wards_zones WHERE code = 'WD')
WHERE location_lat BETWEEN 28.639 AND 28.641 AND location_lng BETWEEN 77.110 AND 77.112 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'WD-MN'), zone_id = (SELECT id FROM wards_zones WHERE code = 'WD')
WHERE location_lat BETWEEN 28.658 AND 28.660 AND location_lng BETWEEN 77.103 AND 77.106 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'WD-MP'), zone_id = (SELECT id FROM wards_zones WHERE code = 'WD')
WHERE location_lat BETWEEN 28.636 AND 28.639 AND location_lng BETWEEN 77.120 AND 77.123 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'WD-NL'), zone_id = (SELECT id FROM wards_zones WHERE code = 'WD')
WHERE location_lat BETWEEN 28.681 AND 28.684 AND location_lng BETWEEN 77.066 AND 77.069 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'WD-MK'), zone_id = (SELECT id FROM wards_zones WHERE code = 'WD')
WHERE location_lat BETWEEN 28.680 AND 28.682 AND location_lng BETWEEN 77.035 AND 77.038 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'WD-PL'), zone_id = (SELECT id FROM wards_zones WHERE code = 'WD')
WHERE location_lat BETWEEN 28.553 AND 28.555 AND location_lng BETWEEN 77.091 AND 77.094 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'WD-NJ'), zone_id = (SELECT id FROM wards_zones WHERE code = 'WD')
WHERE location_lat BETWEEN 28.608 AND 28.611 AND location_lng BETWEEN 76.978 AND 76.982 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'WD-DM'), zone_id = (SELECT id FROM wards_zones WHERE code = 'WD')
WHERE location_lat BETWEEN 28.591 AND 28.594 AND location_lng BETWEEN 77.059 AND 77.062 AND ward_id IS NULL;

-- Central Delhi new wards
UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'CD-DG'), zone_id = (SELECT id FROM wards_zones WHERE code = 'CD')
WHERE location_lat BETWEEN 28.642 AND 28.645 AND location_lng BETWEEN 77.243 AND 77.246 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'CD-PG'), zone_id = (SELECT id FROM wards_zones WHERE code = 'CD')
WHERE location_lat BETWEEN 28.644 AND 28.647 AND location_lng BETWEEN 77.211 AND 77.214 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'CD-RP'), zone_id = (SELECT id FROM wards_zones WHERE code = 'CD')
WHERE location_lat BETWEEN 28.641 AND 28.644 AND location_lng BETWEEN 77.182 AND 77.185 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'CD-PN'), zone_id = (SELECT id FROM wards_zones WHERE code = 'CD')
WHERE location_lat BETWEEN 28.650 AND 28.652 AND location_lng BETWEEN 77.164 AND 77.167 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'CD-MH'), zone_id = (SELECT id FROM wards_zones WHERE code = 'CD')
WHERE location_lat BETWEEN 28.625 AND 28.627 AND location_lng BETWEEN 77.233 AND 77.236 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'CD-BK'), zone_id = (SELECT id FROM wards_zones WHERE code = 'CD')
WHERE location_lat BETWEEN 28.627 AND 28.630 AND location_lng BETWEEN 77.219 AND 77.222 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'CD-DY'), zone_id = (SELECT id FROM wards_zones WHERE code = 'CD')
WHERE location_lat BETWEEN 28.646 AND 28.648 AND location_lng BETWEEN 77.238 AND 77.241 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'CD-SR'), zone_id = (SELECT id FROM wards_zones WHERE code = 'CD')
WHERE location_lat BETWEEN 28.665 AND 28.668 AND location_lng BETWEEN 77.188 AND 77.191 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'CD-DN'), zone_id = (SELECT id FROM wards_zones WHERE code = 'CD')
WHERE location_lat BETWEEN 28.657 AND 28.660 AND location_lng BETWEEN 77.161 AND 77.164 AND ward_id IS NULL;

UPDATE issues SET ward_id = (SELECT id FROM wards WHERE code = 'CD-RN'), zone_id = (SELECT id FROM wards_zones WHERE code = 'CD')
WHERE location_lat BETWEEN 28.642 AND 28.645 AND location_lng BETWEEN 77.176 AND 77.179 AND ward_id IS NULL;

-- ============================================
-- PART 4: UPDATE STATISTICS
-- ============================================

-- Recalculate all ward statistics with new data
SELECT update_all_ward_statistics();

-- ============================================
-- PART 5: VERIFICATION QUERY
-- ============================================

-- Display comprehensive results showing all 75 wards
SELECT 
  w.name as ward_name,
  w.code as ward_code,
  z.name as zone_name,
  w.population,
  w.area_sqkm,
  COUNT(i.id) as total_issues,
  COUNT(CASE WHEN i.status = 'resolved' THEN 1 END) as resolved,
  COUNT(CASE WHEN i.status = 'in_progress' THEN 1 END) as in_progress,
  COUNT(CASE WHEN i.status = 'acknowledged' THEN 1 END) as acknowledged,
  COUNT(CASE WHEN i.status = 'reported' THEN 1 END) as reported,
  COALESCE(ws.total_score, 0) as score,
  CASE 
    WHEN COALESCE(ws.total_score, 0) >= 80 THEN 'High Performer'
    WHEN COALESCE(ws.total_score, 0) >= 60 THEN 'Good Performer'
    WHEN COALESCE(ws.total_score, 0) >= 40 THEN 'Medium Performer'
    ELSE 'Needs Improvement'
  END as performance_category
FROM wards w
LEFT JOIN wards_zones z ON w.zone_id = z.id
LEFT JOIN issues i ON i.ward_id = w.id
LEFT JOIN ward_statistics ws ON ws.ward_id = w.id
GROUP BY w.id, w.name, w.code, z.name, w.population, w.area_sqkm, ws.total_score
ORDER BY z.name, ws.total_score DESC NULLS LAST;

-- Summary by zone
SELECT 
  z.name as zone_name,
  COUNT(DISTINCT w.id) as total_wards,
  COUNT(i.id) as total_issues,
  COUNT(CASE WHEN i.status = 'resolved' THEN 1 END) as resolved_issues,
  ROUND(AVG(ws.total_score), 2) as avg_zone_score
FROM wards_zones z
LEFT JOIN wards w ON w.zone_id = z.id
LEFT JOIN issues i ON i.ward_id = w.id
LEFT JOIN ward_statistics ws ON ws.ward_id = w.id
GROUP BY z.id, z.name
ORDER BY avg_zone_score DESC NULLS LAST;
