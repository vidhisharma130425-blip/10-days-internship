const express = require('express');
const { asyncHandler } = require('../middleware/errorHandler');
const facilityController = require('../controllers/facilityController');

const router = express.Router();

router.get('/', asyncHandler(facilityController.listFacilities));
router.get('/:id', asyncHandler(facilityController.getFacility));
router.post('/', asyncHandler(facilityController.createFacility));
router.put('/:id', asyncHandler(facilityController.updateFacility));
router.delete('/:id', asyncHandler(facilityController.deleteFacility));

module.exports = router;
