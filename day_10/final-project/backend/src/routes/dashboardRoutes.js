const express = require('express');
const { asyncHandler } = require('../middleware/errorHandler');
const dashboardController = require('../controllers/dashboardController');

const router = express.Router();

router.get('/stats', asyncHandler(dashboardController.getStats));

module.exports = router;
