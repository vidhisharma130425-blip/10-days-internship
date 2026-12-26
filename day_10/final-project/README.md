# Smart Facility Management Dashboard

## Project Overview

The **Smart Facility Management Dashboard** is a full-stack web application built as the **Day 10 Internship Final Project** (Web Development track). It enables organizations such as hospitals, schools, offices, and public facilities to manage facility records, monitor cleanliness scores, log inspections, and track complaints from a centralized interface.

The project lives under `day_10/final-project/` and consists of:
- A **React + TypeScript + Vite** admin dashboard (`frontend/react-app`) covering dashboard metrics, facilities management, inspections, and complaints.
- A standalone **Angular 22 + TypeScript** inspection management module (`frontend/angular-app`) connected to the same backend API and MySQL database.
- A **Node.js + Express** REST API (`backend`) with validation, transactional updates, and centralized error handling.
- A **MySQL 8.0+** relational database (`database/schema.sql` and `database/seed.sql`).
- An `ml/` directory containing a short README explaining that machine learning is not applicable to this Web Development implementation.

---

## Problem Statement

Organizations managing multiple campuses, buildings, or public spaces frequently rely on disconnected spreadsheets or manual logs to track cleanliness checks, inspection outcomes, and complaints. This fragmented workflow creates several operational issues:
- Poorly maintained facilities are difficult to identify early.
- Inspection histories lack consistency and reliable linkage to current facility status.
- Open and high-priority complaints are harder to monitor through resolution.
- Separate frontends or tools risk duplicating backend logic and drifting out of sync.

This project centralizes facilities, inspections, complaints, and live dashboard metrics behind a single REST API and relational database shared by both frontend applications.

---

## Features

### React Admin Dashboard (`frontend/react-app`)
- **Dashboard (`/`):**
  - Displays live statistics calculated from MySQL via `/api/dashboard/stats`: total facilities, total inspections, total complaints, open complaints, and average cleanliness score.
  - Shows cleanliness status distribution across **Good** (8–10), **Average** (5–7), and **Poor** (1–4) with percentage bars, plus a pending count for uninspected facilities.
  - Lists the 5 most recent inspections and 5 most recent complaints.
- **Facilities (`/facilities`):**
  - Lists all facilities with name, location, type, cleanliness score, cleanliness status, and last inspection date.
  - Add and edit facilities using an accessible native `<dialog>` modal form.
  - Delete facilities with a confirmation dialog (cascades to linked inspections and complaints).
  - Search by facility name or location and filter by facility type (`Hospital`, `School`, `Office`, `Public Facility`) and cleanliness status (`Good`, `Average`, `Poor`, `Pending`).
- **Inspections (`/inspections`):**
  - Record inspections by selecting a facility and entering inspector name, date, cleanliness score (1–10), and remarks.
  - Automatically calculates inspection status (and previews it before submission):
    - `8–10`: **Passed** (updates facility status to **Good**)
    - `5–7`: **Needs Improvement** (updates facility status to **Average**)
    - `1–4`: **Failed** (updates facility status to **Poor**)
  - Transactionally updates the facility's latest cleanliness score, status, and last inspection date.
  - Displays inspection history with optional filtering by facility.
- **Complaints (`/complaints`):**
  - Submit complaints linked to a facility with title, description, priority (`Low`, `Medium`, `High`), and date.
  - Filter complaints by priority and status.
  - Update complaint status inline between `Open`, `In Progress`, and `Resolved`.
- **Responsive UX & Validation:**
  - Sidebar navigation with a mobile drawer toggle, responsive grids, and horizontally scrollable tables.
  - Client-side and server-side validation, loading indicators, empty states, dismissible success alerts, and explicit error banners.

### Angular Inspection Management App (`frontend/angular-app`)
- Built as a genuine standalone **Angular 22 + TypeScript** application using `HttpClient`, Reactive Forms, and Signals.
- Connects to the same Express REST API and MySQL database as the React dashboard (no separate backend or database).
- Fetches and displays available facilities from `GET /api/facilities`.
- Provides a validated inspection submission form with live auto-calculated status preview and submits records via `POST /api/inspections`.
- Displays success and error messages and refreshes both facilities and inspection records (`GET /api/inspections`) after each submission.

---

## Technology Stack

| Layer | Technology | Purpose |
| --- | --- | --- |
| Main Frontend | React 18, TypeScript, Vite 6, React Router 6 | Typed component architecture, fast dev server/build, and client-side routing. |
| Additional Frontend | Angular 22, TypeScript 6, RxJS 7.8 | Standalone API-connected Inspection Management module using `HttpClient`, Signals, and Reactive Forms. |
| Icons & Styling | Lucide React, Responsive CSS | Clean dashboard styling with CSS custom properties, semantic status badges, and responsive media queries. |
| Backend | Node.js, Express 4, CORS, dotenv | REST API server with modular routing, middleware validation, environment config, and centralized error handling. |
| Database | MySQL 8.0+ (`mysql2`) | Relational persistence with foreign keys, check constraints, unique keys, indexes, and transactions. |
| Testing | Node.js built-in test runner (`node:test`) | Zero-dependency unit and HTTP integration tests. |

---

## Architecture

### System Flow

```text
React App (http://localhost:5173)   ──┐
                                      ├──▶ Express REST API (http://localhost:5001/api) ──▶ MySQL (smart_facility_db)
Angular App (http://localhost:4200) ──┘
```

### Folder Structure

```text
day_10/final-project/
├── backend/
│   ├── src/
│   │   ├── config/db.js              # MySQL connection pool (mysql2/promise)
│   │   ├── controllers/              # HTTP request/response handlers
│   │   ├── middleware/
│   │   │   ├── errorHandler.js       # AppError, asyncHandler, 404 & error middleware
│   │   │   └── validators.js         # Validation rules & status derivation helpers
│   │   ├── routes/                   # Express routers per resource
│   │   ├── services/                 # SQL queries and transaction logic
│   │   ├── app.js                    # Express configuration & CORS policy
│   │   └── server.js                 # Startup entrypoint
│   ├── tests/api.test.js             # Unit & HTTP integration tests
│   ├── .env.example
│   └── package.json
├── database/
│   ├── schema.sql                    # Database and table definitions
│   └── seed.sql                      # Realistic sample data
├── frontend/
│   ├── react-app/
│   │   ├── src/
│   │   │   ├── components/           # Layout, StatCard, StatusBadge, dialogs, alerts
│   │   │   ├── pages/                # Dashboard, Facilities, Inspections, Complaints
│   │   │   ├── services/api.ts       # Typed Fetch API client
│   │   │   ├── styles/global.css     # Responsive styles
│   │   │   ├── types/index.ts        # Shared TypeScript types
│   │   │   └── utils/format.ts       # Constants, date & status helpers
│   │   ├── .env.example
│   │   └── package.json
│   └── angular-app/
│       ├── src/app/
│       │   ├── models/facility.model.ts
│       │   ├── services/facility-api.service.ts
│       │   ├── app.component.ts
│       │   ├── app.component.html
│       │   ├── app.component.css
│       │   └── app.config.ts
│       ├── angular.json
│       └── package.json
├── ml/
│   └── README.md                     # Explains ML is N/A for Web Development track
└── README.md
```

### Request Lifecycle
1. Both frontends send JSON requests to the Express API over CORS-allowed origins.
2. Backend requests pass through `Route → Controller → Validator → Service → MySQL Pool`.
3. Responses use a consistent JSON envelope (`{ success: true, data }` or `{ success: false, error, details? }`).
4. Database credentials are read only from `backend/.env` and are never exposed to either frontend.

---

## Database Design

Database name: `smart_facility_db` (defined in `database/schema.sql`, seeded by `database/seed.sql`).

### Tables

1. **`facilities`**
   - `id`: `INT UNSIGNED NOT NULL AUTO_INCREMENT` (Primary Key)
   - `name`: `VARCHAR(120) NOT NULL`
   - `location`: `VARCHAR(180) NOT NULL`
   - `type`: `ENUM('Hospital', 'School', 'Office', 'Public Facility') NOT NULL`
   - `cleanliness_score`: `TINYINT UNSIGNED NULL` (`CHECK` between `1` and `10`)
   - `cleanliness_status`: `ENUM('Good', 'Average', 'Poor', 'Pending') NOT NULL DEFAULT 'Pending'`
   - `last_inspection_date`: `DATE NULL`
   - `created_at`, `updated_at`: `TIMESTAMP`
   - Unique key on `(name, location)` and indexes on `type` and `cleanliness_status`.

2. **`inspections`**
   - `id`: `INT UNSIGNED NOT NULL AUTO_INCREMENT` (Primary Key)
   - `facility_id`: `INT UNSIGNED NOT NULL` (Foreign Key → `facilities.id`, `ON DELETE CASCADE ON UPDATE CASCADE`)
   - `inspector_name`: `VARCHAR(100) NOT NULL`
   - `inspection_date`: `DATE NOT NULL`
   - `cleanliness_score`: `TINYINT UNSIGNED NOT NULL` (`CHECK` between `1` and `10`)
   - `status`: `ENUM('Passed', 'Needs Improvement', 'Failed') NOT NULL`
   - `remarks`: `TEXT NULL`
   - `created_at`, `updated_at`: `TIMESTAMP`
   - Indexes on `facility_id` and `inspection_date`.

3. **`complaints`**
   - `id`: `INT UNSIGNED NOT NULL AUTO_INCREMENT` (Primary Key)
   - `facility_id`: `INT UNSIGNED NOT NULL` (Foreign Key → `facilities.id`, `ON DELETE CASCADE ON UPDATE CASCADE`)
   - `title`: `VARCHAR(150) NOT NULL`
   - `description`: `TEXT NOT NULL`
   - `priority`: `ENUM('Low', 'Medium', 'High') NOT NULL DEFAULT 'Medium'`
   - `status`: `ENUM('Open', 'In Progress', 'Resolved') NOT NULL DEFAULT 'Open'`
   - `complaint_date`: `DATE NOT NULL`
   - `created_at`, `updated_at`: `TIMESTAMP`
   - Indexes on `facility_id`, `status`, and `priority`.

### Relationships
- **One Facility → Many Inspections** (`1:N`)
- **One Facility → Many Complaints** (`1:N`)
- Deleting a facility automatically deletes its associated inspections and complaints via foreign key cascade rules.

### Seed Data
`database/seed.sql` inserts:
- 6 facilities covering Hospital, School, Office, and Public Facility types.
- 8 inspection records aligned with each facility's latest score, status, and date.
- 6 complaints covering Low, Medium, and High priorities and Open, In Progress, and Resolved statuses.

---

## API Documentation

All API endpoints are served under `/api` and return JSON.

### Health

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Checks API and MySQL connectivity (`200` when connected, `503` when disconnected). |

### Facilities

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/facilities` | List facilities. Optional query params: `search`, `type`, `status`. |
| `GET` | `/api/facilities/:id` | Get a single facility by ID. |
| `POST` | `/api/facilities` | Create a new facility (`name`, `location`, `type`). |
| `PUT` | `/api/facilities/:id` | Update facility fields. |
| `DELETE` | `/api/facilities/:id` | Delete a facility and cascade-delete linked inspections and complaints. |

### Inspections

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/inspections` | List inspections with facility metadata. Optional query param: `facility_id`. |
| `GET` | `/api/inspections/:id` | Get a single inspection by ID. |
| `POST` | `/api/inspections` | Record an inspection (`facility_id`, `inspector_name`, `inspection_date`, `cleanliness_score`, optional `remarks`) and update the facility summary inside a MySQL transaction. |

### Complaints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/complaints` | List complaints with facility metadata. Optional query params: `facility_id`, `status`, `priority`. |
| `GET` | `/api/complaints/:id` | Get a single complaint by ID. |
| `POST` | `/api/complaints` | Create a complaint (`facility_id`, `title`, `description`, optional `priority`, optional `complaint_date`). |
| `PUT` | `/api/complaints/:id` | Update complaint `status`, `priority`, `title`, `description`, or `complaint_date`. |

### Dashboard

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/dashboard/stats` | Returns live aggregate counts, `averageCleanlinessScore`, `facilitiesByCleanliness`, `complaintsByStatus`, `recentInspections` (latest 5), and `recentComplaints` (latest 5). |

### Error Status Codes
- `400`: Invalid ID, invalid JSON, or validation failure (missing field, out-of-range score, invalid date/enum).
- `404`: Route or referenced record not found.
- `409`: Duplicate `(name, location)` facility entry.
- `503`: MySQL database unavailable or connection/authentication error.
- `500`: Unexpected server error.

---

## Installation

### Prerequisites
- **Node.js** `>= 22.22.3` (Angular CLI 22 requirement; verified on `v26.7.0`) and **npm** (`11.19.0`)
- **MySQL** `8.0+` (verified installed locally at `/usr/local/mysql/bin/mysql`, `Ver 8.0.45`)

### Steps

From `day_10/final-project/`:

1. **Install dependencies** (if not already installed):
   ```bash
   npm --prefix backend install
   npm --prefix frontend/react-app install
   npm --prefix frontend/angular-app install
   ```

2. **Start MySQL Server** (on macOS, via **System Settings → MySQL → Start MySQL Server**, or):
   ```bash
   sudo /usr/local/mysql/support-files/mysql.server start
   ```

3. **Create and seed the database:**
   ```bash
   mysql -u root -p < database/schema.sql
   mysql -u root -p < database/seed.sql
   ```

4. **Create backend environment configuration:**
   ```bash
   cp backend/.env.example backend/.env
   ```
   Update `DB_PASSWORD` (and any other values) in `backend/.env` to match your local MySQL setup.

---

## Environment Variables

### Backend (`backend/.env`, copied from `backend/.env.example`)

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `5001` | Express server port (`5001` avoids macOS AirPlay Receiver on port `5000`). |
| `NODE_ENV` | `development` | Application environment mode. |
| `DB_HOST` | `127.0.0.1` | MySQL host address. |
| `DB_PORT` | `3306` | MySQL port. |
| `DB_USER` | `root` | MySQL username. |
| `DB_PASSWORD` | _(required)_ | MySQL password. Keep this file untracked and private. |
| `DB_NAME` | `smart_facility_db` | Target MySQL database name. |
| `CORS_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173,http://localhost:4200,http://127.0.0.1:4200` | Comma-separated origins allowed to call the API. |

### React Frontend (`frontend/react-app/.env`, optional, copied from `.env.example`)

| Variable | Default | Description |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `http://localhost:5001/api` | Base URL used by the React Fetch API client. |

> **Note:** The Angular application reads its API base URL (`http://localhost:5001/api`) from `frontend/angular-app/src/app/services/facility-api.service.ts`.

---

## How to Run

Open three terminals inside `day_10/final-project/`:

### 1. Backend API (`http://localhost:5001`)
```bash
npm --prefix backend start
```
For auto-reload during development:
```bash
npm --prefix backend run dev
```
Health check endpoint: `http://localhost:5001/api/health`

### 2. React Dashboard (`http://localhost:5173`)
```bash
npm --prefix frontend/react-app run dev
```

### 3. Angular Inspection App (`http://localhost:4200`)
```bash
npm --prefix frontend/angular-app start
```

### Verification Commands (Tests & Builds)

```bash
# Backend unit & HTTP integration tests (includes live MySQL CRUD test when MySQL is running)
npm --prefix backend test

# React production build
npm --prefix frontend/react-app run build

# Angular production build
npm --prefix frontend/angular-app run build
```

**Verified Automated Results (at build time):**
- Backend tests: `10 passed, 0 failed, 1 skipped` (6 validation/scoring unit tests and 4 HTTP API tests passed; the live MySQL CRUD test was skipped when MySQL was stopped).
- React production build (`tsc -b && vite build`): Passed.
- Angular production build (`ng build`): Passed.

---

## Screenshots

Screenshots have not been added to the repository yet. After starting MySQL and all three applications locally, captures can be added here for:
- React Dashboard overview (`/`)
- React Facilities management view with search/filters and add/edit modal (`/facilities`)
- React Inspections form and history table (`/inspections`)
- React Complaints log and inline status updates (`/complaints`)
- Angular Inspection Management page (`http://localhost:4200`)

---

## Challenges Faced

1. **macOS port `5000` conflict:** On macOS, AirPlay Receiver commonly occupies port `5000`, which can prevent a standard Express server from binding cleanly.
2. **Angular CLI 22 peer dependency mismatch:** Global Angular CLI `22.3.2` required TypeScript `>=6.0 <6.1`, causing an `ERESOLVE` error during installation with TypeScript `~5.9.2`.
3. **Keeping facility summaries accurate with backdated inspections:** Simply overwriting a facility's score on every `POST /api/inspections` call would allow an older inspection entry to replace a newer inspection's score and date.
4. **Sharing one backend safely across two frontends:** Both React (`5173`) and Angular (`4200`) needed to call the same REST API with consistent validation and error handling without duplicating backend logic.
5. **Graceful behavior when MySQL is stopped:** During automated verification in the build environment, the local MySQL daemon was not running, risking silent failures or misleading fake data.

---

## Solutions

1. **Switched default backend port to `5001`:** Configured `PORT=5001` as the default in `backend/src/server.js`, `backend/.env.example`, React's API client, and Angular's `FacilityApiService`.
2. **Aligned Angular TypeScript version:** Updated `frontend/angular-app/package.json` to use `"typescript": "~6.0.2"`, allowing `npm install` and `ng build` to complete cleanly with zero errors.
3. **Transactional inspection sync:** Wrapped inspection creation in a MySQL transaction (`beginTransaction` / `commit` / `rollback`), locked the parent facility row (`FOR UPDATE`), and recalculated `cleanliness_score`, `cleanliness_status`, and `last_inspection_date` from the chronologically latest inspection (`ORDER BY inspection_date DESC, id DESC LIMIT 1`).
4. **Shared CORS-enabled REST API & typed clients:** Configured an explicit `CORS_ORIGINS` allowlist in `backend/src/app.js`, standardized JSON response envelopes, centralized server-side validation in `validators.js`, and wired both React (`fetch`) and Angular (`HttpClient`) to the same endpoints.
5. **Explicit `503` health/error handling & transparent tests:** Added `/api/health` and MySQL error-code mapping in `errorHandler.js` so database outages return clear HTTP `503` responses. Structured `backend/tests/api.test.js` so unit and HTTP tests always run and the live MySQL CRUD test skips transparently when MySQL is unreachable rather than mocking the database.

---

## Future Improvements

- Add authentication and role-based access control (Admin, Inspector, Maintenance Staff).
- Add Angular environment files so the API base URL is configurable per environment without editing `facility-api.service.ts`.
- Add pagination and sorting for large facility, inspection, and complaint datasets.
- Add exportable CSV/PDF reports for inspection logs and compliance summaries.
- Add trend charts showing facility cleanliness scores over time.
- Add notifications for newly submitted `High` priority complaints.
- Fix the missing newline in the repository root `.gitignore` between `**/.angular/` and `day_10/final-project/backend/.env` so local secrets and Angular cache directories are properly ignored.
