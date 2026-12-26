const express = require('express');
const cors = require('cors');
const { checkConnection } = require('./config/db');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const facilityRoutes = require('./routes/facilityRoutes');
const inspectionRoutes = require('./routes/inspectionRoutes');
const complaintRoutes = require('./routes/complaintRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');

const app = express();

const defaultOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:4200',
  'http://127.0.0.1:4200',
];

const allowedOrigins = process.env.CORS_ORIGINS
  ? process.env.CORS_ORIGINS.split(',').map((origin) => origin.trim()).filter(Boolean)
  : defaultOrigins;

app.use(
  cors({
    origin(origin, callback) {
      // Allow same-origin / CLI tools (curl, tests) with no Origin header
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} is not allowed by CORS policy.`));
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json({ limit: '1mb' }));

// Health check endpoint
app.get('/api/health', async (_req, res) => {
  try {
    await checkConnection();
    res.json({
      success: true,
      status: 'ok',
      database: 'connected',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    res.status(503).json({
      success: false,
      status: 'degraded',
      database: 'disconnected',
      error: 'Unable to reach MySQL database.',
      timestamp: new Date().toISOString(),
    });
  }
});

// Resource routes
app.use('/api/facilities', facilityRoutes);
app.use('/api/inspections', inspectionRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/dashboard', dashboardRoutes);

// 404 & centralized error handlers
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
