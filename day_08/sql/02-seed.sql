USE facilities_training;

INSERT INTO users (id, name, email, role) VALUES
(1, 'Aarav Mehta', 'aarav@example.test', 'admin'),
(2, 'Nisha Rao', 'nisha@example.test', 'inspector'),
(3, 'Kabir Shah', 'kabir@example.test', 'staff'),
(4, 'Maya Iyer', 'maya@example.test', 'staff');

INSERT INTO departments (id, name, code) VALUES
(1, 'Operations', 'OPS'),
(2, 'Engineering', 'ENG'),
(3, 'Human Resources', 'HR');

INSERT INTO employees (id, user_id, department_id, employee_code, job_title, salary, hired_at, status) VALUES
(1, 1, 1, 'EMP-001', 'Operations Manager', 92000.00, '2020-04-15', 'active'),
(2, 2, 2, 'EMP-002', 'Safety Inspector', 78000.00, '2021-08-02', 'active'),
(3, 3, 2, 'EMP-003', 'Facilities Engineer', 86500.00, '2019-11-18', 'active'),
(4, 4, 3, 'EMP-004', 'People Specialist', 69000.00, '2022-01-10', 'active');

INSERT INTO facilities (id, department_id, name, location, type, status, capacity, opened_at) VALUES
(1, 1, 'Central Cafeteria', 'Building A - Ground Floor', 'cafeteria', 'active', 180, '2018-06-01'),
(2, 2, 'North Wing Laboratory', 'Building B - Level 2', 'laboratory', 'active', 36, '2020-09-12'),
(3, 2, 'Server Room 01', 'Building B - Basement', 'server-room', 'active', 8, '2017-03-22'),
(4, 3, 'Wellness Room', 'Building C - Level 1', 'wellness', 'maintenance', 20, '2021-05-07');

INSERT INTO inspections (id, facility_id, inspector_id, inspected_at, score, status, notes) VALUES
(1, 1, 2, '2026-01-10', 92.00, 'passed', 'Clean and safely stocked.'),
(2, 2, 2, '2026-01-12', 68.00, 'failed', 'Ventilation service is overdue.'),
(3, 3, 2, '2026-01-14', 81.00, 'passed', 'Access log needs a monthly review.'),
(4, 4, 2, '2026-01-15', 54.00, 'failed', 'Water leak reported near the sink.');

INSERT INTO complaints (id, facility_id, inspection_id, reported_by, assigned_to, title, description, priority, status, resolved_at) VALUES
(1, 2, 2, 3, 2, 'Laboratory ventilation', 'Airflow is weak during afternoon sessions.', 'high', 'open', NULL),
(2, 4, 4, 4, 3, 'Wellness room leak', 'Water collects below the sink after use.', 'high', 'in_progress', NULL),
(3, 1, 1, 1, 3, 'Cafeteria lighting', 'One light flickers near the north entrance.', 'low', 'resolved', '2026-01-18 10:30:00');

