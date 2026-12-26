const express = require('express');
const { asyncHandler } = require('../middleware/errorHandler');
const complaintController = require('../controllers/complaintController');

const router = express.Router();

router.get('/', asyncHandler(complaintController.listComplaints));
router.get('/:id', asyncHandler(complaintController.getComplaint));
router.post('/', asyncHandler(complaintController.createComplaint));
router.put('/:id', asyncHandler(complaintController.updateComplaint));

module.exports = router;
