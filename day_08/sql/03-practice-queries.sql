USE facilities_training;

-- CRUD: create, read, update, delete. Run the DELETE last or inside a transaction.
INSERT INTO facilities (department_id, name, location, type, status, capacity)
VALUES (1, 'Training Room', 'Building A - Level 1', 'classroom', 'active', 40);

SELECT id, name, location, status FROM facilities ORDER BY name;

UPDATE facilities SET status = 'maintenance' WHERE name = 'Training Room';

START TRANSACTION;
DELETE FROM facilities WHERE name = 'Training Room';
ROLLBACK;

-- Department employees: JOIN plus WHERE and ORDER BY.
SELECT d.name AS department, e.employee_code, u.name AS employee, e.job_title, e.salary
FROM employees e
JOIN departments d ON d.id = e.department_id
LEFT JOIN users u ON u.id = e.user_id
WHERE e.status = 'active'
ORDER BY d.name, e.salary DESC;

-- Average salary by department: GROUP BY and HAVING.
SELECT d.name AS department, ROUND(AVG(e.salary), 2) AS average_salary, COUNT(*) AS employee_count
FROM departments d
JOIN employees e ON e.department_id = d.id
GROUP BY d.id, d.name
HAVING AVG(e.salary) > 70000
ORDER BY average_salary DESC;

-- Highest-paid employee: subquery.
SELECT u.name, e.job_title, e.salary, d.name AS department
FROM employees e
JOIN users u ON u.id = e.user_id
JOIN departments d ON d.id = e.department_id
WHERE e.salary = (SELECT MAX(salary) FROM employees);

-- Poor facilities: latest inspection score below 70.
SELECT f.name AS facility, f.location, i.score, i.inspected_at, i.status
FROM facilities f
JOIN inspections i ON i.facility_id = f.id
WHERE i.inspected_at = (
    SELECT MAX(i2.inspected_at)
    FROM inspections i2
    WHERE i2.facility_id = f.id
)
AND i.score < 70
ORDER BY i.score ASC;

-- Complaint counts by facility, including facilities with zero complaints.
SELECT f.name AS facility, COUNT(c.id) AS complaint_count
FROM facilities f
LEFT JOIN complaints c ON c.facility_id = f.id
GROUP BY f.id, f.name
ORDER BY complaint_count DESC, facility;

-- Inspection history for one facility.
SELECT f.name AS facility, i.inspected_at, i.score, i.status, u.name AS inspector, i.notes
FROM inspections i
JOIN facilities f ON f.id = i.facility_id
JOIN users u ON u.id = i.inspector_id
WHERE f.id = 2
ORDER BY i.inspected_at DESC;

-- Index inspection: this matches the common facility/date history filter.
CREATE INDEX inspections_facility_score_idx ON inspections (facility_id, score);
EXPLAIN SELECT * FROM inspections WHERE facility_id = 2 AND score < 70;

-- Transaction: resolve a complaint and restore its facility in one unit of work.
START TRANSACTION;
UPDATE complaints
SET status = 'resolved', resolved_at = CURRENT_TIMESTAMP
WHERE id = 2;
UPDATE facilities SET status = 'active' WHERE id = 4;
COMMIT;

