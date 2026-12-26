# Smart Facility Management Dashboard

A full-stack web application for managing organizational facilities (hospitals, schools, offices, and public facilities), monitoring cleanliness scores, recording inspections, and tracking maintenance or hygiene complaints from a centralized dashboard.

Built as the **Day 10 Internship Final Project** under the **Web Development** track.

---

## 1. Problem Statement & Objective

Organizations managing multiple campuses, buildings, or public spaces often track cleanliness checks, inspection results, and complaints in disconnected spreadsheets or paper logs. This makes it difficult to:
- Spot facilities with poor cleanliness scores early.
- Maintain a reliable history of past inspections.
- Track unresolved complaints and prioritize urgent issues.

**Objective:** Build a working, database-backed Smart Facility Management Dashboard that centralizes facilities, inspections, complaints, and real-time analytics behind a clean REST API, with both a primary **React + TypeScript** dashboard and a dedicated **Angular + TypeScript** inspection management module sharing the same backend and MySQL database.

---

## 2. Key Features

### React Admin Dashboard (`frontend/react-app`)
- **Dashboard Overview (`/`)**
  - Live summary cards calculated from MySQL: Total Facilities, Total Inspections, Total Complaints, Open Complaints, and average cleanliness score.
  - Cleanliness distribution breakdown: Good (8–10), Average (5–7), and Poor (1–4) with percentage bars (plus pending count for uninspected facilities).
  - Recent Inspections and Recent Complaints tables.
- **Facilities Module (`/facilities`)**
  - View all facilities with score, cleanliness status, and last inspection date.
  - Add and edit facilities via an accessible modal form (`<dialog>`).
  - Delete facilities with confirmation dialog (cascades to linked inspections and complaints).
  - Search by name or location, and filter by facility type (`Hospital`, `School`, `Office`, `Public Facility`) and cleanliness status (`Good`, `Average`, `Poor`, `Pending`).
- **Inspections Module (`/inspections`)**
  - Record a new inspection (facility, inspector name, date, cleanliness score 1–10, remarks).
  - Live status preview calculated automatically from score:
    - `8–10` → **Passed** (updates facility status to **Good**)
    - `5–7` → **Needs Improvement** (updates facility status to **Average**)
    - `1–4` → **Failed** (updates facility status to **Poor**)
  - Automatically updates the selected facility's latest cleanliness score, status, and last inspection date inside a MySQL transaction (ordered by `inspection_date DESC, id DESC`).
  - View full inspection history with optional facility filter.
- **Complaints Module (`/complaints`)**
  - Submit complaints linked to a facility with title, description, priority (`Low`, `Medium`, `High`), and date.
  - Filter complaints by priority and status.
  - Update complaint status inline (`Open`, `In Progress`, `Resolved`).
- **UX & Validation**
  - Responsive sidebar navigation with mobile drawer toggle.
  - Client-side and server-side validation, loading indicators, empty states, dismissible success alerts, and clear error banners (never fails silently).

### Angular Inspection Management App (`frontend/angular-app`)
- Standalone **Angular 22 + TypeScript** application using `HttpClient`, Reactive Forms, and Signals.
- Connects directly to the **exact same Express backend API and MySQL database** as the React app (no duplicate backend or database).
- Fetches and displays available facilities (`GET /api/facilities`).
- Provides a validated inspection submission form with live auto-calculated status preview (`POST /api/inspections`).
- Displays success/error notifications and reloads inspection records (`GET /api/inspections`) and facility scores automatically after submission.

---

## 3. Technology Stack

| Layer | Technology | Why It Is Used |
| --- | --- | --- |
| Main Frontend | React 18, TypeScript, Vite | Fast development/builds, reusable typed components, clean SPA routing (`react-router-dom`). |
| Angular Module | Angular 22, TypeScript, RxJS | Satisfies the required Angular API-connected module using standalone components, Signals, Reactive Forms, and `HttpClient`. |
| Icons & Styling | Lucide React, Responsive CSS | Clean admin layout with CSS custom properties, semantic status badges, and mobile-first media queries without heavy UI framework bloat. |
| Backend | Node.js, Express 4, CORS, dotenv | Lightweight, well-structured REST API with centralized error handling and environment configuration. |
| Database | MySQL 8.0+ (`mysql2`) | Relational schema with primary keys, foreign keys, check constraints, indexes, and transactional updates. |
| Testing | Node.js built-in test runner (`node:test`) | Zero-dependency unit and HTTP integration tests. |

---

## 4. Folder Structure

```text
day_10/final-project/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js                 # MySQL connection pool (mysql2/promise)
│   │   ├── controllers/              # HTTP request/response handlers
│   │   ├── middleware/
│   │   │   ├── errorHandler.js       # AppError, asyncHandler, 404 & error middleware
│   │   │   └── validators.js         # Input validation & status derivation helpers
│   │   ├── routes/                   # Express routers for each resource
│   │   ├── services/                 # SQL query and transaction logic
│   │   ├── app.js                    # Express app configuration & CORS
│   │   └── server.js                 # Startup entrypoint
│   ├── tests/
│   │   └── api.test.js               # Unit & HTTP integration tests
│   ├── .env.example
│   └── package.json
├── database/
│   ├── schema.sql                    # CREATE DATABASE + 3 relational tables
│   └── seed.sql                      # Realistic sample data
├── frontend/
│   ├── react-app/                    # Main React + TypeScript + Vite dashboard
│   │   ├── src/
│   │   │   ├── components/           # Layout, StatCard, StatusBadge, dialogs, alerts
│   │   │   ├── pages/                # Dashboard, Facilities, Inspections, Complaints
│   │   │   ├── services/api.ts       # Typed Fetch API client
│   │   │   ├── styles/global.css     # Responsive design system
│   │   │   ├── types/index.ts        # Shared TypeScript interfaces
│   │   │   └── utils/format.ts       # Constants, date & status helpers
│   │   ├── .env.example
│   │   └── package.json
│   └── angular-app/                  # Standalone Angular + TypeScript app
│       ├── src/app/
│       │   ├── models/               # Facility & Inspection interfaces
│       │   ├── services/             # HttpClient API service
│       │   ├── app.component.*       # Inspection Management Page
│       │   └── app.config.ts         # provideHttpClient()
│       ├── angular.json
│       └── package.json
├── ml/
│   └── README.md                     # Notes ML is N/A for Web Development track
└── README.md
```

---

## 5. Architecture & Data Flow

```text
React App (http://localhost:5173)  ──┐
                                     ├──▶ Express REST API (http://localhost:5001/api) ──▶ MySQL (smart_facility_db)
Angular App (http://localhost:4200) ─┘
```

1. Both frontends communicate strictly through JSON REST APIs using CORS-allowed origins.
2. Database credentials exist only on the backend in `.env` (never exposed to frontend code).
3. Request flow: `Route → Controller → Validator → Service → MySQL Pool → JSON Response`.
4. Errors flow through `errorHandler.js`, translating validation errors (`400`), missing records (`404`), duplicate entries (`409`), and database outages (`503`) into consistent `{ success: false, error: "..." }` JSON payloads.

---

## 6. Database Schema & Relationships

Database name: `smart_facility_db`

### Tables
1. **`facilities`**
   - `id` (PK, `INT UNSIGNED AUTO_INCREMENT`)
   - `name` (`VARCHAR(120) NOT NULL`)
   - `location` (`VARCHAR(180) NOT NULL`)
   - `type` (`ENUM('Hospital','School','Office','Public Facility') NOT NULL`)
   - `cleanliness_score` (`TINYINT UNSIGNED NULL`, checked `1–10`)
   - `cleanliness_status` (`ENUM('Good','Average','Poor','Pending') NOT NULL DEFAULT 'Pending'`)
   - `last_inspection_date` (`DATE NULL`)
   - `created_at`, `updated_at` (`TIMESTAMP`)
   - Unique key on `(name, location)` to prevent exact duplicate entries.

2. **`inspections`**
   - `id` (PK)
   - `facility_id` (FK → `facilities.id`, `ON DELETE CASCADE`)
   - `inspector_name` (`VARCHAR(100) NOT NULL`)
   - `inspection_date` (`DATE NOT NULL`)
   - `cleanliness_score` (`TINYINT UNSIGNED NOT NULL`, checked `1–10`)
   - `status` (`ENUM('Passed','Needs Improvement','Failed') NOT NULL`)
   - `remarks` (`TEXT NULL`)
   - `created_at`, `updated_at` (`TIMESTAMP`)

3. **`complaints`**
   - `id` (PK)
   - `facility_id` (FK → `facilities.id`, `ON DELETE CASCADE`)
   - `title` (`VARCHAR(150) NOT NULL`)
   - `description` (`TEXT NOT NULL`)
   - `priority` (`ENUM('Low','Medium','High') NOT NULL DEFAULT 'Medium'`)
   - `status` (`ENUM('Open','In Progress','Resolved') NOT NULL DEFAULT 'Open'`)
   - `complaint_date` (`DATE NOT NULL`)
   - `created_at`, `updated_at` (`TIMESTAMP`)

### Relationships
- One **Facility** has many **Inspections** (`1:N`).
- One **Facility** has many **Complaints** (`1:N`).
- Deleting a facility cascades and removes its associated inspections and complaints.

---

## 7. REST API Endpoints

All endpoints are prefixed with `/api`.

### Health
| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Verifies API and MySQL connectivity (`200` or `503`). |

### Facilities
| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/facilities` | List facilities (supports `?search=`, `?type=`, `?status=`). |
| `GET` | `/api/facilities/:id` | Retrieve a single facility by ID. |
| `POST` | `/api/facilities` | Create a new facility. |
| `PUT` | `/api/facilities/:id` | Update facility details. |
| `DELETE` | `/api/facilities/:id` | Delete a facility and its linked records. |

### Inspections
| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/inspections` | List inspections joined with facility info (supports `?facility_id=`). |
| `GET` | `/api/inspections/:id` | Retrieve a single inspection by ID. |
| `POST` | `/api/inspections` | Record an inspection (transactionally updates facility score/status/date). |

### Complaints
| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/complaints` | List complaints joined with facility info (supports `?facility_id=`, `?status=`, `?priority=`). |
| `GET` | `/api/complaints/:id` | Retrieve a single complaint by ID. |
| `POST` | `/api/complaints` | Create a new complaint. |
| `PUT` | `/api/complaints/:id` | Update complaint status, priority, or details. |

### Dashboard
| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/dashboard/stats` | Returns live aggregate metrics, cleanliness counts, recent inspections, and recent complaints. |

---

## 8. Prerequisites

- **Node.js** `>= 22.22.3` (verified on `v26.7.0`) and **npm** (verified on `11.19.0`)
- **MySQL** `8.0+` (installed at `/usr/local/mysql/bin/mysql` on this machine, `Ver 8.0.45`)

---

## 9. Installation & Setup (Step-by-Step)

All commands below assume your terminal is inside `day_10/final-project`.

### Step 1: Start MySQL and Create + Seed the Database

Start your MySQL server (on macOS, via **System Settings → MySQL → Start MySQL Server**, or `sudo /usr/local/mysql/support-files/mysql.server start`).

Then import the schema and seed data:

```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed.sql
```

### Step 2: Configure Environment Variables

Copy the backend example file and fill in your MySQL password:

```bash
cp backend/.env.example backend/.env
```

Edit `backend/.env`:
```env
PORT=5001
NODE_ENV=development
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=smart_facility_db
CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173,http://localhost:4200,http://127.0.0.1:4200
```

> **Note:** Port `5001` is used by default to avoid conflicts with macOS AirPlay Receiver on port `5000`.

Optional (React custom API URL):
```bash
cp frontend/react-app/.env.example frontend/react-app/.env
```

### Step 3: Install Dependencies

Dependencies have already been installed during setup, or can be reinstalled cleanly with:

```bash
npm --prefix backend install
npm --prefix frontend/react-app install
npm --prefix frontend/angular-app install
```

---

## 10. Running the Applications

Open **three terminal tabs** inside `day_10/final-project`:

**Terminal 1 — Backend API (`http://localhost:5001`):**
```bash
npm --prefix backend start
```
*(Or `npm --prefix backend run dev` for auto-reload.)*

**Terminal 2 — React Dashboard (`http://localhost:5173`):**
```bash
npm --prefix frontend/react-app run dev
```

**Terminal 3 — Angular Inspection App (`http://localhost:4200`):**
```bash
npm --prefix frontend/angular-app start
```

Verify API connectivity anytime by visiting: `http://localhost:5001/api/health`

---

## 11. Testing & Production Builds

Run the backend test suite (unit tests + HTTP API tests + full MySQL CRUD test when MySQL is running):
```bash
npm --prefix backend test
```

Build React for production:
```bash
npm --prefix frontend/react-app run build
```

Build Angular for production:
```bash
npm --prefix frontend/angular-app run build
```

---

## 12. Important Technical Decisions

- **Port `5001` default:** Avoids macOS port `5000` collisions with AirPlay Receiver.
- **Transactional inspection creation:** Submitting an inspection wraps the insert and facility summary update inside a MySQL transaction, and derives the facility's latest status by querying `ORDER BY inspection_date DESC, id DESC LIMIT 1` so backdated entries do not overwrite newer inspections.
- **Native `<dialog>` elements:** Used for facility add/edit and delete confirmation modals to get native focus handling, Escape-to-close, and backdrop dismissal with minimal code.
- **Shared API architecture:** Both React and Angular consume the exact same Express endpoints and MySQL database without duplicating server logic.
- **Zero-dependency backend testing:** Uses Node's built-in `node:test` and `node:assert/strict`.
- **Single-source validation:** Backend enforces all constraints even when requests bypass the UI; MySQL enforces foreign keys, enums, and `CHECK (cleanliness_score BETWEEN 1 AND 10)`.

---

## 13. Known Limitations

- MySQL was stopped on the host environment during automated verification, so live database CRUD execution and manual browser verification require starting MySQL and running `schema.sql`/`seed.sql` locally first.
- No authentication/authorization layer is included (kept intentionally out of scope per assignment requirements).
- The Angular app's API base URL is set to `http://localhost:5001/api` inside `facility-api.service.ts` for straightforward local development.

---

## 14. Future Improvements

- Add role-based authentication (Admin, Inspector, Staff).
- Add CSV/PDF export for inspection history and monthly compliance reports.
- Add pagination for large inspection and complaint tables.
- Move Angular API URL into Angular environment files for multi-environment deployments.
- Add chart visualizations (score trends over time) and email/webhook alerts for `High` priority complaints.

---

## 15. Short 10–15 Minute Presentation Guide

1. **Problem & Goal (1 min):** Explain how fragmented logs make facility cleanliness hard to monitor, and introduce the Smart Facility Management Dashboard.
2. **Architecture & Database (2 min):** Walk through `schema.sql` (`facilities`, `inspections`, `complaints`, 1:N foreign keys) and show how both React and Angular hit the same Express API on port `5001`.
3. **Live Dashboard Demo (2 min):** Open React `/` and point out that every metric and distribution bar comes from `/api/dashboard/stats`.
4. **Facilities CRUD Demo (2 min):** Search, filter by type/status, add a new facility, edit it, and show the delete confirmation dialog.
5. **Inspections & Auto-Status Demo (2 min):** Submit an inspection in React (score 4 or 9), show the automatic status calculation and how the facility's score/status updates automatically.
6. **Complaints Workflow Demo (2 min):** Submit a `High` priority complaint and transition its status from `Open` → `In Progress` → `Resolved`. Refresh Dashboard to show live stats updated.
7. **Angular Integration Demo (2 min):** Open Angular on `http://localhost:4200`, show the same facilities list loaded from Express, submit a new inspection from Angular, and switch back to React to prove both apps share the same live MySQL database.
8. **Validation & Wrap-up (1 min):** Show form validation errors and briefly mention `npm test`, future enhancements, and why `ml/` is marked N/A.
