const inspectionService = require('../services/inspectionService');
const { parsePositiveInt, validateInspectionPayload } = require('../middleware/validators');

async function listInspections(req, res) {
  const facilityId = req.query.facility_id
    ? parsePositiveInt(req.query.facility_id, 'facility_id')
    : undefined;
  const inspections = await inspectionService.getAllInspections({ facilityId });
  res.json({ success: true, data: inspections });
}

async function getInspection(req, res) {
  const id = parsePositiveInt(req.params.id, 'inspection id');
  const inspection = await inspectionService.getInspectionById(id);
  res.json({ success: true, data: inspection });
}

async function createInspection(req, res) {
  const validated = validateInspectionPayload(req.body);
  const created = await inspectionService.createInspection(validated);
  res.status(201).json({
    success: true,
    message: 'Inspection recorded and facility status updated.',
    data: created,
  });
}

module.exports = {
  listInspections,
  getInspection,
  createInspection,
};
