# Day 9 – Angular, TypeScript and API Integration

## Project: Facility Inspection Dashboard

### Objective
To develop a responsive Facility Inspection Dashboard using Angular and TypeScript and integrate it with a REST API for managing facility information and inspection records.

### Technologies Used
- Angular 22
- TypeScript
- HTML5
- CSS3
- Node.js
- Express.js
- REST API
- RxJS

### Features

**1. Dashboard**
- Displays total registered facilities.
- Shows Good, Average and Poor facility counts.
- Displays facility overview and recent inspections.

**2. Facility Management**
- Displays all registered facilities.
- Search facilities by name, location or type.
- Filter facilities by cleanliness status.
- Sort facilities by name, cleanliness score or inspection date.
- View individual facility details.

**3. Inspection Management**
- Submit new facility inspections.
- Select a facility from the available list.
- Enter inspector details, inspection date, cleanliness score and remarks.
- Automatically determines inspection status based on cleanliness score.
- Saves inspection records through the REST API.

**4. Inspection History**
- Displays previously submitted inspections.
- Shows facility name, inspector, date, cleanliness score, remarks and status.
- Sorts records by inspection date.

### REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/facilities` | Retrieve all facilities |
| GET | `/api/facilities/:id` | Retrieve facility by ID |
| GET | `/api/inspections` | Retrieve inspection history |
| POST | `/api/inspections` | Add a new inspection |

### Project Structure

```text
day_09/
├── angular-app/
│   └── src/
│       └── app/
│           ├── models/
│           ├── pages/
│           │   ├── dashboard/
│           │   ├── facilities/
│           │   ├── facility-details/
│           │   ├── inspection-form/
│           │   └── inspection-history/
│           ├── services/
│           ├── app.config.ts
│           ├── app.routes.ts
│           └── app.ts
│
├── api-integration/
│   ├── server.js
│   ├── package.json
│   └── package-lock.json
│
└── README.md
```

### How to Run the Project

**1. Start the REST API**

Open a terminal:

```bash
cd api-integration
npm install
node server.js
```

API runs at: `http://localhost:3000`

**2. Start the Angular Application**

Open another terminal:

```bash
cd angular-app
npm install
ng serve --open
```

Application runs at: `http://localhost:4200`

### Testing
- Verified all five application pages.
- Tested facility search, filtering and sorting.
- Tested facility details retrieval.
- Tested inspection submission through POST API.
- Verified inspection history retrieval.
- Successfully completed Angular production build using `ng build`.

### Conclusion
The Facility Inspection Dashboard was successfully developed using Angular and TypeScript with Express.js REST API integration. The application supports facility monitoring, inspection submission and inspection history management.