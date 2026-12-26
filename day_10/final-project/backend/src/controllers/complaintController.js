const complaintService = require('../services/complaintService');
const {
  parsePositiveInt,
  validateComplaintCreatePayload,
  validateComplaintUpdatePayload,
} = require('../middleware/validators');

async function listComplaints(req, res) {
  const facilityId = req.query.facility_id
    ? parsePositiveInt(req.query.facility_id, 'facility_id')
    : undefined;
  const { status, priority } = req.query;
  const complaints = await complaintService.getAllComplaints({ facilityId, status, priority });
  res.json({ success: true, data: complaints });
}

async function getComplaint(req, res) {
  const id = parsePositiveInt(req.params.id, 'complaint id');
  const complaint = await complaintService.getComplaintById(id);
  res.json({ success: true, data: complaint });
}

async function createComplaint(req, res) {
  const validated = validateComplaintCreatePayload(req.body);
  const created = await complaintService.createComplaint(validated);
  res.status(201).json({
    success: true,
    message: 'Complaint submitted successfully.',
    data: created,
  });
}

async function updateComplaint(req, res) {
  const id = parsePositiveInt(req.params.id, 'complaint id');
  const validated = validateComplaintUpdatePayload(req.body);
  const updated = await complaintService.updateComplaint(id, validated);
  res.json({
    success: true,
    message: 'Complaint updated successfully.',
    data: updated,
  });
}

module.exports = {
  listComplaints,
  getComplaint,
  createComplaint,
  updateComplaint,
};
