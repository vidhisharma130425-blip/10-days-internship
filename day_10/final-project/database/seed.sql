-- Smart Facility Management Dashboard
-- Sample Seed Data (Safe to inspect and re-run after clearing or on a fresh DB)

USE smart_facility_db;

-- Reset sample tables cleanly in FK-safe order
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE complaints;
TRUNCATE TABLE inspections;
TRUNCATE TABLE facilities;
SET FOREIGN_KEY_CHECKS = 1;

-- Facilities (6 realistic entries across all 4 facility types)
INSERT INTO facilities (name, location, type, cleanliness_score, cleanliness_status, last_inspection_date) VALUES
  ('City General Hospital', 'MG Road, Sector 4', 'Hospital', 9, 'Good', '2026-12-20'),
  ('Greenfield Public School', 'Oak Avenue, Block B', 'School', 6, 'Average', '2026-12-18'),
  ('Apex Corporate Tower', 'Tech Park Phase 2', 'Office', 8, 'Good', '2026-12-22'),
  ('Central Metro Station', 'Downtown Transit Hub', 'Public Facility', 4, 'Poor', '2026-12-19'),
  ('Riverside Community Clinic', 'Riverbank Lane, West', 'Hospital', 7, 'Average', '2026-12-17'),
  ('Civic Library Annex', 'Heritage Square, North', 'Public Facility', 9, 'Good', '2026-12-21');

-- Inspections (8 realistic records matching facility latest scores/statuses/dates)
INSERT INTO inspections (facility_id, inspector_name, inspection_date, cleanliness_score, status, remarks) VALUES
  (1, 'Dr. Ananya Mehta', '2026-12-10', 8, 'Passed', 'Emergency ward and corridors sanitized properly.'),
  (1, 'Dr. Ananya Mehta', '2026-12-20', 9, 'Passed', 'All washrooms, lobby and ICU waiting area spotless.'),
  (2, 'Rohan Verma', '2026-12-18', 6, 'Needs Improvement', 'Classrooms clean; cafeteria floor needs more frequent mopping.'),
  (3, 'Priya Nair', '2026-12-12', 7, 'Needs Improvement', 'Pantry bins near capacity on floor 3.'),
  (3, 'Priya Nair', '2026-12-22', 8, 'Passed', 'Floor 3 pantry addressed; lobby and elevators well maintained.'),
  (4, 'Vikram Patel', '2026-12-19', 4, 'Failed', 'Overflowing waste bins near platform 2 and damp restroom floors.'),
  (5, 'Sneha Kapoor', '2026-12-17', 7, 'Needs Improvement', 'Waiting room acceptable; signage near disposal unit faded.'),
  (6, 'Arjun Rao', '2026-12-21', 9, 'Passed', 'Reading halls, restrooms and entrance courtyard well kept.');

-- Complaints (6 realistic records covering all priorities and statuses)
INSERT INTO complaints (facility_id, title, description, priority, status, complaint_date) VALUES
  (4, 'Overflowing trash bins on platform 2', 'Waste bins near the south escalator have not been emptied since morning.', 'High', 'Open', '2026-12-23'),
  (4, 'Slippery restroom floor', 'Continuous water leak near the washbasin causing a slip hazard for commuters.', 'High', 'In Progress', '2026-12-22'),
  (2, 'Cafeteria spill cleanup delay', 'Sticky beverage spills remained near table 4 through the afternoon break.', 'Medium', 'Open', '2026-12-21'),
  (5, 'Hand sanitizer dispenser empty', 'Dispenser at the reception entrance needs refilling.', 'Low', 'Resolved', '2026-12-19'),
  (3, 'Breakroom odor near sink', 'Pantry sink drain on the 3rd floor emits a faint odor after lunch hours.', 'Medium', 'In Progress', '2026-12-20'),
  (1, 'Delayed linen pickup in ward B', 'Used laundry cart waited longer than scheduled outside ward B.', 'Low', 'Resolved', '2026-12-15');
