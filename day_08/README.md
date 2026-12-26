# Day 8 — Database + Laravel

This deliverable covers relational database design and a Laravel REST API for a small facilities-management domain.

## Deliverables

```text
day-08/
├── sql/
│   ├── 01-schema.sql             # Standalone MySQL schema
│   ├── 02-seed.sql               # Sample rows for SQL practice
│   └── 03-practice-queries.sql   # SELECT, JOIN, GROUP BY, HAVING, subquery, index, transaction
├── database/
│   ├── README.md                 # Relational design notes
│   ├── schema.sql                # Copy of the standalone schema entry point
│   └── seed.sql                  # Copy of the sample dataset entry point
├── laravel-api/
│   ├── app/                      # Models, API controllers, requests, middleware
│   ├── bootstrap/                # Laravel application bootstrap
│   ├── database/                 # Laravel migrations and seeder
│   ├── routes/api.php            # API resource routes
│   ├── composer.json
│   └── .env.example
└── README.md
```

## Domain relationships

```text
Department 1 ──── * Employee
Department 1 ──── * Facility
User       1 ──── 0..1 Employee
User       1 ──── * Inspection
User       1 ──── * Complaint
Facility   1 ──── * Inspection
Facility   1 ──── * Complaint
Inspection 1 ──── * Complaint (optional)
```

Primary keys are numeric `id` values. Foreign keys preserve referential integrity, and indexes support the common department, facility, status, date, and assignment lookups.

## Run the SQL exercises

The standalone SQL uses MySQL 8+ syntax:

```bash
mysql -u root -p < sql/01-schema.sql
mysql -u root -p facilities_training < sql/02-seed.sql
mysql -u root -p facilities_training < sql/03-practice-queries.sql
```

The schema script creates and selects the `facilities_training` database. The query file contains examples of CRUD, filtering, sorting, aggregation, joins, a subquery, an index, and a transaction.

## Run the Laravel API

PHP 8.2+ and Composer are required. From `day-08/laravel-api`:

```bash
composer install
copy .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan serve
```

On macOS/Linux, replace `copy` with `cp`. Set `DB_*` values in `.env` for MySQL, or set `DB_CONNECTION=sqlite` and point `DB_DATABASE` at a local SQLite file.

The API token in `.env.example` is for learning only. Send it on every request:

```http
Authorization: Bearer day-08-training-token
Accept: application/json
Content-Type: application/json
```

Laravel's API routes are served under `/api` by the application bootstrap. The complete CRUD resources are:

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/facilities` | List facilities with optional `department_id`, `status`, `search`, and `per_page` filters |
| POST | `/api/facilities` | Create a facility |
| GET | `/api/facilities/{facility}` | Read a facility with department, inspections, and complaints |
| PUT/PATCH | `/api/facilities/{facility}` | Update a facility |
| DELETE | `/api/facilities/{facility}` | Delete a facility |
| GET/POST | `/api/inspections`, `/api/inspections/{inspection}` | Read/create inspection records |
| PUT/PATCH/DELETE | `/api/inspections/{inspection}` | Update/delete an inspection |
| GET/POST | `/api/complaints`, `/api/complaints/{complaint}` | Read/create complaints |
| PUT/PATCH/DELETE | `/api/complaints/{complaint}` | Update/delete a complaint |

Examples:

```bash
curl http://127.0.0.1:8000/api/facilities -H "Authorization: Bearer day-08-training-token" -H "Accept: application/json"

curl -X POST http://127.0.0.1:8000/api/facilities `
  -H "Authorization: Bearer day-08-training-token" `
  -H "Content-Type: application/json" `
  -d '{"department_id":1,"name":"North Wing Lab","location":"Building A","type":"laboratory","status":"active","capacity":36}'
```

## Request flow

```text
HTTP request
  → API route / api.token middleware
  → Form Request validation
  → resource controller
  → Eloquent model + relationship query
  → database
  → JSON resource response
```

## Practice checklist

- [ ] Explain the difference between a primary key and a foreign key.
- [ ] Explain why `HAVING` is used after `GROUP BY` while `WHERE` filters rows first.
- [ ] Trace `POST /api/complaints` through middleware, validation, controller, model, and response.
- [ ] Add pagination or a department endpoint.
- [ ] Replace the training token with Laravel Sanctum for a production-style authentication flow.

