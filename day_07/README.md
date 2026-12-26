# Day 7 — Next.js + Node.js

This exercise converts the Day 6 employee dashboard into a modern full-stack application:

- `nextjs-app/` — a Next.js 14 App Router frontend with server-rendered pages, dynamic routes, client components, loading/error UI, and form interactions.
- `node-api/` — an Express REST API with routes, controllers, services, models, validation, middleware, and utility modules.

## Run the project

Open two terminals from `day-07/`:

```bash
cd node-api
npm install
copy .env.example .env
npm run dev
```

In a second terminal:

```bash
cd nextjs-app
npm install
copy .env.example .env.local
npm run dev
```

Visit [http://localhost:3000/employees](http://localhost:3000/employees). The API runs at [http://localhost:4000](http://localhost:4000).

On macOS/Linux, use `cp` instead of `copy` for the environment example files.

The API intentionally uses an in-memory service seeded from `node-api/src/data/employees.json`, so changes reset when the API restarts. This keeps the exercise focused on application architecture rather than database setup.

## Frontend routes

| Route | Purpose | Next.js concept |
| --- | --- | --- |
| `/employees` | Directory, metrics, filtering and sorting | Server page + client component |
| `/employees/[id]` | Employee profile | Dynamic route + server data fetching |
| `/employees/[id]/edit` | Edit employee | Dynamic route + client form |
| `/employees/create` | Create employee | Client form + API mutation |

The root route redirects to `/employees`. `loading.tsx` provides a route-level loading state and `error.tsx` provides a recoverable error state.

## API endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/health` | Health check |
| GET | `/api/employees` | List employees; supports `search`, `department`, `status`, and `sort` query parameters |
| GET | `/api/employees/:id` | Get one employee |
| POST | `/api/employees` | Create an employee |
| PUT | `/api/employees/:id` | Update an employee |
| DELETE | `/api/employees/:id` | Delete an employee |

POST and PUT bodies are validated with Zod. If `API_KEY` is set in the API `.env`, write operations require either `x-api-key` or `Authorization: Bearer <key>`. Set the same value as `NEXT_PUBLIC_API_KEY` in the Next.js `.env.local` when using the frontend with API-key protection enabled.

## Architecture

```text
Next.js page/client component
          ↓ fetch()
Express route → validation/auth middleware → controller
                                                ↓
                                             service
                                                ↓
                                           model/data
```

The API separates HTTP concerns from business logic: controllers shape request/response handling, the service owns employee operations, validation guards input, and centralized error middleware formats failures.

## Useful checks

```bash
cd node-api
npm run build

cd ../nextjs-app
npm run build
```
