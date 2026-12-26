# Day 6 — TypeScript + React Employee Management Dashboard

This deliverable is a standalone Day 6 project. It does not import or depend on any file in `day-05`.

## Deliverables

```text
day-06/
├── typescript/
│   ├── src/index.ts       # TypeScript practice examples
│   ├── package.json
│   └── tsconfig.json
├── react-app/
│   ├── public/employees.json
│   ├── src/
│   │   ├── api/            # Typed local API adapter
│   │   ├── components/     # Reusable React components
│   │   ├── hooks/           # useEmployees custom hook
│   │   ├── data/            # Typed constants
│   │   ├── types.ts
│   │   ├── utils.ts
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── styles.css
│   ├── package.json
│   ├── tsconfig.json
│   ├── tsconfig.node.json
│   ├── vite.config.ts
│   └── index.html
└── README.md
```

## Run the TypeScript practice

```bash
cd day-06/typescript
npm install
npm run check
npm run build
```

`src/index.ts` demonstrates primitive types, arrays and objects, interfaces, type aliases, unions, enums, optional properties, functions, classes, generics, narrowing, and custom type guards.

## Run the React dashboard

```bash
cd day-06/react-app
npm install
npm run dev
```

Open the local URL printed by Vite. For a production check:

```bash
npm run build
npm run preview
```

## Dashboard features

- KPI cards for total employees, average salary, departments, and active employees
- Search across name, role, department, email, and location
- Department, status, and employment-type filters
- Sorting by name, salary, and joined date
- View details in a reusable drawer
- Add and edit employees with typed validation
- Delete with confirmation
- Loading, error, empty, and toast feedback states
- Responsive layout for desktop, tablet, and mobile
- API-shaped data access with `GET`, `POST`, `PUT`, `DELETE`, and reset operations

## API integration notes

The app uses `public/employees.json` as a standalone seed endpoint. The API adapter fetches that data on first load and persists changes in `localStorage` under `day-06.employee-dashboard.v1`, so CRUD interactions work without a backend. Replacing `employeeApi.ts` with real REST requests keeps the React components unchanged.

## TypeScript and React objectives covered

- Strict TypeScript configuration and typed props
- Interfaces, type aliases, enums, unions, optional properties, generics, and type guards
- Functional components, JSX, composition, state, events, and forms
- Conditional rendering, list rendering, and controlled inputs
- `useState`, `useEffect`, and a custom `useEmployees` hook
- Async API calls with `unknown` error narrowing
