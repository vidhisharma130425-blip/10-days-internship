const facilityService = require('../services/facilityService');
const { parsePositiveInt, validateFacilityPayload } = require('../middleware/validators');

async function listFacilities(req, res) {
  const { search, type, status } = req.query;
  const facilities = await facilityService.getAllFacilities({ search, type, status });
  res.json({ success: true, data: facilities });
}

async function getFacility(req, res) {
  const id = parsePositiveInt(req.params.id, 'facility id');
  const facility = await facilityService.getFacilityById(id);
  res.json({ success: true, data: facility });
}

async function createFacility(req, res) {
  const validated = validateFacilityPayload(req.body, { isUpdate: false });
  const created = await facilityService.createFacility(validated);
  res.status(201).json({
    success: true,
    message: 'Facility created successfully.',
    data: created,
  });
}

async function updateFacility(req, res) {
  const id = parsePositiveInt(req.params.id, 'facility id');
  const validated = validateFacilityPayload(req.body, { isUpdate: true });
  const updated = await facilityService.updateFacility(id, validated);
  res.json({
    success: true,
    message: 'Facility updated successfully.',
    data: updated,
  });
}

async function deleteFacility(req, res) {
  const id = parsePositiveInt(req.params.id, 'facility id');
  const deleted = await facilityService.deleteFacility(id);
  res.json({
    success: true,
    message: 'Facility deleted successfully.',
    data: deleted,
  });
}

module.exports = {
  listFacilities,
  getFacility,
  createFacility,
  updateFacility,
  deleteFacility,
};
