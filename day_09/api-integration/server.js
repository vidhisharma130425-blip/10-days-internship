const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Sample facility data
const facilities = [
  {
    id: 1,
    name: 'Main Hospital',
    location: 'Akola',
    type: 'Hospital',
    cleanlinessScore: 9,
    status: 'Good',
    lastInspection: '2026-12-20'
  },
  {
    id: 2,
    name: 'City School',
    location: 'Amravati',
    type: 'School',
    cleanlinessScore: 6,
    status: 'Average',
    lastInspection: '2026-12-18'
  },
  {
    id: 3,
    name: 'Central Bus Stand',
    location: 'Akola',
    type: 'Public Facility',
    cleanlinessScore: 3,
    status: 'Poor',
    lastInspection: '2026-12-15'
  },
  {
    id: 4,
    name: 'Community Health Centre',
    location: 'Washim',
    type: 'Healthcare',
    cleanlinessScore: 8,
    status: 'Good',
    lastInspection: '2026-12-22'
  }
];

// Sample inspection history
let inspections = [
  {
    id: 1,
    facilityId: 1,
    facilityName: 'Main Hospital',
    inspectorName: 'Rahul Sharma',
    inspectionDate: '2026-12-20',
    cleanlinessScore: 9,
    remarks: 'Facility is clean and well maintained.',
    status: 'Passed'
  }
];

// Welcome API
app.get('/', (req, res) => {
  res.json({ message: 'Facility Inspection REST API is running.' });
});

// Get all facilities
app.get('/api/facilities', (req, res) => {
  res.json(facilities);
});

// Get facility by ID
app.get('/api/facilities/:id', (req, res) => {
  const facility = facilities.find(
    item => item.id === Number(req.params.id)
  );

  if (!facility) {
    return res.status(404).json({ message: 'Facility not found.' });
  }

  res.json(facility);
});

// Get all inspections
app.get('/api/inspections', (req, res) => {
  res.json(inspections);
});

// Add a new inspection
app.post('/api/inspections', (req, res) => {
  const {
    facilityId,
    facilityName,
    inspectorName,
    inspectionDate,
    cleanlinessScore,
    remarks,
    status
  } = req.body;

  if (
    !facilityId ||
    !facilityName ||
    !inspectorName ||
    !inspectionDate ||
    cleanlinessScore === undefined ||
    !remarks ||
    !status
  ) {
    return res.status(400).json({
      message: 'Please provide all inspection details.'
    });
  }

  const newInspection = {
    id: inspections.length
      ? Math.max(...inspections.map(item => item.id)) + 1
      : 1,
    facilityId: Number(facilityId),
    facilityName,
    inspectorName,
    inspectionDate,
    cleanlinessScore: Number(cleanlinessScore),
    remarks,
    status
  };

  inspections.push(newInspection);

  res.status(201).json({
    message: 'Inspection added successfully.',
    inspection: newInspection
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Facility Inspection API running at http://localhost:${PORT}`);
});