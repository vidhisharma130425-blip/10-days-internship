CREATE DATABASE IF NOT EXISTS facilities_training
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE facilities_training;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS complaints;
DROP TABLE IF EXISTS inspections;
DROP TABLE IF EXISTS facilities;
DROP TABLE IF EXISTS employees;
DROP TABLE IF EXISTS departments;
DROP TABLE IF EXISTS users;
SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE users (
    id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(190) NOT NULL UNIQUE,
    password VARCHAR(255) NULL,
    role VARCHAR(40) NOT NULL DEFAULT 'staff',
    created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE departments (
    id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(120) NOT NULL UNIQUE,
    code VARCHAR(20) NOT NULL UNIQUE,
    created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE employees (
    id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT UNSIGNED NULL UNIQUE,
    department_id BIGINT UNSIGNED NOT NULL,
    employee_code VARCHAR(30) NOT NULL UNIQUE,
    job_title VARCHAR(120) NOT NULL,
    salary DECIMAL(12, 2) NOT NULL,
    hired_at DATE NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'active',
    created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT employees_user_fk FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT employees_department_fk FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE RESTRICT,
    INDEX employees_department_status_idx (department_id, status),
    INDEX employees_salary_idx (salary)
) ENGINE=InnoDB;

CREATE TABLE facilities (
    id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    department_id BIGINT UNSIGNED NOT NULL,
    name VARCHAR(160) NOT NULL,
    location VARCHAR(200) NOT NULL,
    type VARCHAR(80) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'active',
    capacity INT UNSIGNED NULL,
    opened_at DATE NULL,
    created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT facilities_department_fk FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE RESTRICT,
    INDEX facilities_department_idx (department_id),
    INDEX facilities_status_idx (status)
) ENGINE=InnoDB;

CREATE TABLE inspections (
    id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    facility_id BIGINT UNSIGNED NOT NULL,
    inspector_id BIGINT UNSIGNED NOT NULL,
    inspected_at DATE NOT NULL,
    score DECIMAL(5, 2) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'passed',
    notes TEXT NULL,
    created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT inspections_facility_fk FOREIGN KEY (facility_id) REFERENCES facilities(id) ON DELETE CASCADE,
    CONSTRAINT inspections_inspector_fk FOREIGN KEY (inspector_id) REFERENCES users(id) ON DELETE RESTRICT,
    INDEX inspections_facility_date_idx (facility_id, inspected_at),
    INDEX inspections_status_idx (status)
) ENGINE=InnoDB;

CREATE TABLE complaints (
    id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    facility_id BIGINT UNSIGNED NOT NULL,
    inspection_id BIGINT UNSIGNED NULL,
    reported_by BIGINT UNSIGNED NOT NULL,
    assigned_to BIGINT UNSIGNED NULL,
    title VARCHAR(180) NOT NULL,
    description TEXT NOT NULL,
    priority VARCHAR(20) NOT NULL DEFAULT 'medium',
    status VARCHAR(30) NOT NULL DEFAULT 'open',
    resolved_at TIMESTAMP NULL,
    created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT complaints_facility_fk FOREIGN KEY (facility_id) REFERENCES facilities(id) ON DELETE CASCADE,
    CONSTRAINT complaints_inspection_fk FOREIGN KEY (inspection_id) REFERENCES inspections(id) ON DELETE SET NULL,
    CONSTRAINT complaints_reporter_fk FOREIGN KEY (reported_by) REFERENCES users(id) ON DELETE RESTRICT,
    CONSTRAINT complaints_assignee_fk FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE SET NULL,
    INDEX complaints_facility_status_idx (facility_id, status),
    INDEX complaints_priority_idx (priority)
) ENGINE=InnoDB;

