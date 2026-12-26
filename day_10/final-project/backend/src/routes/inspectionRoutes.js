const express = require('express');
const { asyncHandler } = require('../middleware/errorHandler');
const inspectionController = require('../controllers/inspectionController');

const router = express.Router();

router.get('/', asyncHandler(inspectionController.listInspections));
router.get('/:id', asyncHandler(inspectionController.getInspection));
router.post('/', asyncHandler(inspectionController.createInspection));

module.exports = router;
