-- Manual Ward Assignment for Testing
-- This assigns existing issues to wards based on approximate coordinate ranges
-- Use this until you add actual ward boundaries

-- Assign South Delhi wards
UPDATE issues 
SET 
  ward_id = (SELECT id FROM wards WHERE code = 'SD-HK'),
  zone_id = (SELECT id FROM wards_zones WHERE code = 'SD')
WHERE location_lat BETWEEN 28.54 AND 28.56
  AND location_lng BETWEEN 77.19 AND 77.21
  AND ward_id IS NULL;

UPDATE issues 
SET 
  ward_id = (SELECT id FROM wards WHERE code = 'SD-GK'),
  zone_id = (SELECT id FROM wards_zones WHERE code = 'SD')
WHERE location_lat BETWEEN 28.545 AND 28.555
  AND location_lng BETWEEN 77.24 AND 77.25
  AND ward_id IS NULL;

UPDATE issues 
SET 
  ward_id = (SELECT id FROM wards WHERE code = 'SD-SK'),
  zone_id = (SELECT id FROM wards_zones WHERE code = 'SD')
WHERE location_lat BETWEEN 28.52 AND 28.53
  AND location_lng BETWEEN 77.20 AND 77.21
  AND ward_id IS NULL;

-- Assign North Delhi wards
UPDATE issues 
SET 
  ward_id = (SELECT id FROM wards WHERE code = 'ND-RO'),
  zone_id = (SELECT id FROM wards_zones WHERE code = 'ND')
WHERE location_lat BETWEEN 28.74 AND 28.76
  AND location_lng BETWEEN 77.06 AND 77.08
  AND ward_id IS NULL;

UPDATE issues 
SET 
  ward_id = (SELECT id FROM wards WHERE code = 'ND-MT'),
  zone_id = (SELECT id FROM wards_zones WHERE code = 'ND')
WHERE location_lat BETWEEN 28.71 AND 28.73
  AND location_lng BETWEEN 77.19 AND 77.20
  AND ward_id IS NULL;

-- Assign East Delhi wards
UPDATE issues 
SET 
  ward_id = (SELECT id FROM wards WHERE code = 'ED-PV'),
  zone_id = (SELECT id FROM wards_zones WHERE code = 'ED')
WHERE location_lat BETWEEN 28.61 AND 28.62
  AND location_lng BETWEEN 77.29 AND 77.30
  AND ward_id IS NULL;

UPDATE issues 
SET 
  ward_id = (SELECT id FROM wards WHERE code = 'ED-LN'),
  zone_id = (SELECT id FROM wards_zones WHERE code = 'ED')
WHERE location_lat BETWEEN 28.63 AND 28.64
  AND location_lng BETWEEN 77.27 AND 77.28
  AND ward_id IS NULL;

-- Assign West Delhi wards
UPDATE issues 
SET 
  ward_id = (SELECT id FROM wards WHERE code = 'WD-DW'),
  zone_id = (SELECT id FROM wards_zones WHERE code = 'WD')
WHERE location_lat BETWEEN 28.59 AND 28.60
  AND location_lng BETWEEN 77.04 AND 77.05
  AND ward_id IS NULL;

UPDATE issues 
SET 
  ward_id = (SELECT id FROM wards WHERE code = 'WD-RG'),
  zone_id = (SELECT id FROM wards_zones WHERE code = 'WD')
WHERE location_lat BETWEEN 28.64 AND 28.65
  AND location_lng BETWEEN 77.12 AND 77.13
  AND ward_id IS NULL;

-- Assign Central Delhi wards
UPDATE issues 
SET 
  ward_id = (SELECT id FROM wards WHERE code = 'CD-CP'),
  zone_id = (SELECT id FROM wards_zones WHERE code = 'CD')
WHERE location_lat BETWEEN 28.625 AND 28.635
  AND location_lng BETWEEN 77.215 AND 77.225
  AND ward_id IS NULL;

UPDATE issues 
SET 
  ward_id = (SELECT id FROM wards WHERE code = 'CD-KB'),
  zone_id = (SELECT id FROM wards_zones WHERE code = 'CD')
WHERE location_lat BETWEEN 28.645 AND 28.655
  AND location_lng BETWEEN 77.185 AND 77.195
  AND ward_id IS NULL;

-- Default: Assign remaining Delhi issues to the nearest ward based on general area
UPDATE issues 
SET 
  ward_id = (SELECT id FROM wards WHERE code = 'CD-CP'), -- Connaught Place as default
  zone_id = (SELECT id FROM wards_zones WHERE code = 'CD')
WHERE location_lat BETWEEN 28.5 AND 28.8
  AND location_lng BETWEEN 76.8 AND 77.5
  AND ward_id IS NULL;

-- Update statistics after assignment
SELECT update_all_ward_statistics();

-- Display results
SELECT 
  w.name as ward_name,
  w.code as ward_code,
  COUNT(i.id) as issues_assigned
FROM wards w
LEFT JOIN issues i ON i.ward_id = w.id
GROUP BY w.id, w.name, w.code
ORDER BY issues_assigned DESC;
