-- Smart Facility Management Dashboard
-- Relational Database Schema (MySQL 8.0+)

CREATE DATABASE IF NOT EXISTS smart_facility_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE smart_facility_db;

-- 1. Facilities table
CREATE TABLE IF NOT EXISTS facilities (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(120) NOT NULL,
  location VARCHAR(180) NOT NULL,
  type ENUM('Hospital', 'School', 'Office', 'Public Facility') NOT NULL,
  cleanliness_score TINYINT UNSIGNED NULL,
  cleanliness_status ENUM('Good', 'Average', 'Poor', 'Pending') NOT NULL DEFAULT 'Pending',
  last_inspection_date DATE NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_facilities_name_location (name, location),
  KEY idx_facilities_type (type),
  KEY idx_facilities_status (cleanliness_status),
  CONSTRAINT chk_facilities_score CHECK (
    cleanliness_score IS NULL OR (cleanliness_score >= 1 AND cleanliness_score <= 10)
  )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Inspections table
CREATE TABLE IF NOT EXISTS inspections (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  facility_id INT UNSIGNED NOT NULL,
  inspector_name VARCHAR(100) NOT NULL,
  inspection_date DATE NOT NULL,
  cleanliness_score TINYINT UNSIGNED NOT NULL,
  status ENUM('Passed', 'Needs Improvement', 'Failed') NOT NULL,
  remarks TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_inspections_facility_id (facility_id),
  KEY idx_inspections_date (inspection_date),
  CONSTRAINT fk_inspections_facility
    FOREIGN KEY (facility_id) REFERENCES facilities(id)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT chk_inspections_score CHECK (
    cleanliness_score >= 1 AND cleanliness_score <= 10
  )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Complaints table
CREATE TABLE IF NOT EXISTS complaints (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  facility_id INT UNSIGNED NOT NULL,
  title VARCHAR(150) NOT NULL,
  description TEXT NOT NULL,
  priority ENUM('Low', 'Medium', 'High') NOT NULL DEFAULT 'Medium',
  status ENUM('Open', 'In Progress', 'Resolved') NOT NULL DEFAULT 'Open',
  complaint_date DATE NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_complaints_facility_id (facility_id),
  KEY idx_complaints_status (status),
  KEY idx_complaints_priority (priority),
  CONSTRAINT fk_complaints_facility
    FOREIGN KEY (facility_id) REFERENCES facilities(id)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
