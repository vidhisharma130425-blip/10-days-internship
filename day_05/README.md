# Day 5 — Modern JavaScript & Employee Dashboard

This deliverable covers modern JavaScript syntax, asynchronous programming, JSON, HTTP concepts, REST operations, and a practical employee dashboard.

## Deliverables

```text
day-05/
├── javascript/
│   └── fundamentals.js        # ES modules, array methods, async patterns, errors
├── employee-dashboard/
│   ├── data/employees.json    # JSON data source used by fetch()
│   ├── index.html
│   ├── styles.css
│   └── app.js
└── README.md
```

## Run the dashboard

Because browsers block `fetch()` for local `file://` URLs, serve the folder with a small local HTTP server:

```bash
cd day-05/employee-dashboard
python -m http.server 5500
```

Open <http://localhost:5500>.

The dashboard fetches `data/employees.json` on first load and stores changes in `localStorage` under `vidhi.employee-dashboard.v1`. Use **Reset data** to restore the JSON seed.

## Features

- Employee listing with responsive cards/table layout
- Search across name, role, department, email, and location
- Department, status, and employment-type filters
- Sort by name, department, joined date, and salary
- Detail drawer for a selected employee
- Add, edit, and delete operations
- Loading, empty, validation, and error states
- Dashboard metrics for headcount, active employees, departments, and payroll
- Accessible labels, keyboard-friendly controls, and responsive layout

## JavaScript objectives demonstrated

- `const` / `let`, primitive and reference data types
- Function declarations, function expressions, and arrow functions
- Arrays, objects, destructuring, spread, and rest parameters
- `map`, `filter`, `reduce`, `find`, `some`, `every`, and `sort`
- Scope, closures, hoisting, and callbacks
- Promises, `async`/`await`, and error handling
- Event-loop concepts and non-blocking UI work
- ES modules and reusable functions
- JSON parsing and `fetch()`
- REST-shaped `GET`, `POST`, `PUT`, and `DELETE` helpers

## API notes

The project uses a JSON file as a lightweight local API source. The CRUD functions in `app.js` are intentionally isolated in `employeeStore`, making it straightforward to replace the localStorage implementation with a real REST API later:

```js
GET    /employees
POST   /employees
PUT    /employees/:id
DELETE /employees/:id
```

## Practice checklist

- [ ] Explain why `fetch()` returns a Promise.
- [ ] Rewrite one arrow function as a regular function and describe the `this` difference.
- [ ] Add a new filter without mutating the source array.
- [ ] Explain why `sort()` needs a copied array in the dashboard.
- [ ] Add pagination or an “export JSON” action.
- [ ] Connect the store to a real REST endpoint.

