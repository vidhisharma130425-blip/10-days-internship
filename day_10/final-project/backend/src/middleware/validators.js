const { AppError } = require('./errorHandler');

const FACILITY_TYPES = ['Hospital', 'School', 'Office', 'Public Facility'];
const CLEANLINESS_STATUSES = ['Good', 'Average', 'Poor', 'Pending'];
const COMPLAINT_PRIORITIES = ['Low', 'Medium', 'High'];
const COMPLAINT_STATUSES = ['Open', 'In Progress', 'Resolved'];

function deriveInspectionStatus(score) {
  if (score >= 8) return 'Passed';
  if (score >= 5) return 'Needs Improvement';
  return 'Failed';
}

function deriveCleanlinessStatus(score) {
  if (score >= 8) return 'Good';
  if (score >= 5) return 'Average';
  return 'Poor';
}

function parsePositiveInt(value, fieldName = 'id') {
  if (typeof value === 'number') {
    if (Number.isInteger(value) && value > 0) return value;
    throw new AppError(400, `Invalid ${fieldName}. Must be a positive integer.`);
  }
  if (typeof value === 'string' && /^\d+$/.test(value.trim())) {
    const parsed = Number.parseInt(value.trim(), 10);
    if (parsed > 0) return parsed;
  }
  throw new AppError(400, `Invalid ${fieldName}. Must be a positive integer.`);
}

function isValidDateString(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value.trim())) {
    return false;
  }
  const [year, month, day] = value.trim().split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function sanitizeText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function validateFacilityPayload(body, { isUpdate = false } = {}) {
  if (!body || typeof body !== 'object') {
    throw new AppError(400, 'Request body must be a JSON object.');
  }

  const errors = [];
  const data = {};

  if (!isUpdate || body.name !== undefined) {
    const name = sanitizeText(body.name);
    if (!name) {
      errors.push('Facility name is required.');
    } else if (name.length > 120) {
      errors.push('Facility name must be 120 characters or fewer.');
    } else {
      data.name = name;
    }
  }

  if (!isUpdate || body.location !== undefined) {
    const location = sanitizeText(body.location);
    if (!location) {
      errors.push('Location is required.');
    } else if (location.length > 180) {
      errors.push('Location must be 180 characters or fewer.');
    } else {
      data.location = location;
    }
  }

  if (!isUpdate || body.type !== undefined) {
    const type = sanitizeText(body.type);
    if (!FACILITY_TYPES.includes(type)) {
      errors.push(`Facility type must be one of: ${FACILITY_TYPES.join(', ')}.`);
    } else {
      data.type = type;
    }
  }

  if (body.cleanliness_score !== undefined && body.cleanliness_score !== null && body.cleanliness_score !== '') {
    const score = Number(body.cleanliness_score);
    if (!Number.isInteger(score) || score < 1 || score > 10) {
      errors.push('Cleanliness score must be an integer between 1 and 10.');
    } else {
      data.cleanliness_score = score;
      data.cleanliness_status = deriveCleanlinessStatus(score);
    }
  } else if (body.cleanliness_status !== undefined) {
    const status = sanitizeText(body.cleanliness_status);
    if (!CLEANLINESS_STATUSES.includes(status)) {
      errors.push(`Cleanliness status must be one of: ${CLEANLINESS_STATUSES.join(', ')}.`);
    } else {
      data.cleanliness_status = status;
    }
  }

  if (isUpdate && Object.keys(data).length === 0 && errors.length === 0) {
    errors.push('Provide at least one field to update.');
  }

  if (errors.length > 0) {
    throw new AppError(400, errors[0], errors);
  }

  return data;
}

function validateInspectionPayload(body) {
  if (!body || typeof body !== 'object') {
    throw new AppError(400, 'Request body must be a JSON object.');
  }

  const errors = [];
  const data = {};

  try {
    data.facility_id = parsePositiveInt(body.facility_id, 'facility_id');
  } catch {
    errors.push('Please select a valid facility.');
  }

  const inspectorName = sanitizeText(body.inspector_name);
  if (!inspectorName) {
    errors.push('Inspector name is required.');
  } else if (inspectorName.length > 100) {
    errors.push('Inspector name must be 100 characters or fewer.');
  } else {
    data.inspector_name = inspectorName;
  }

  const inspectionDate = sanitizeText(body.inspection_date);
  if (!isValidDateString(inspectionDate)) {
    errors.push('Inspection date must be a valid date in YYYY-MM-DD format.');
  } else {
    data.inspection_date = inspectionDate;
  }

  const rawScore = body.cleanliness_score;
  const parsedScore = rawScore === '' || rawScore === null || rawScore === undefined ? NaN : Number(rawScore);
  if (!Number.isInteger(parsedScore) || parsedScore < 1 || parsedScore > 10) {
    errors.push('Cleanliness score must be an integer between 1 and 10.');
  } else {
    data.cleanliness_score = parsedScore;
    data.status = deriveInspectionStatus(parsedScore);
    data.facility_cleanliness_status = deriveCleanlinessStatus(parsedScore);
  }

  if (body.remarks !== undefined && body.remarks !== null) {
    const remarks = sanitizeText(body.remarks);
    if (remarks.length > 1000) {
      errors.push('Remarks must be 1000 characters or fewer.');
    } else {
      data.remarks = remarks || null;
    }
  } else {
    data.remarks = null;
  }

  if (errors.length > 0) {
    throw new AppError(400, errors[0], errors);
  }

  return data;
}

function validateComplaintCreatePayload(body) {
  if (!body || typeof body !== 'object') {
    throw new AppError(400, 'Request body must be a JSON object.');
  }

  const errors = [];
  const data = {};

  try {
    data.facility_id = parsePositiveInt(body.facility_id, 'facility_id');
  } catch {
    errors.push('Please select a valid facility.');
  }

  const title = sanitizeText(body.title);
  if (!title) {
    errors.push('Complaint title is required.');
  } else if (title.length > 150) {
    errors.push('Complaint title must be 150 characters or fewer.');
  } else {
    data.title = title;
  }

  const description = sanitizeText(body.description);
  if (!description) {
    errors.push('Complaint description is required.');
  } else if (description.length > 2000) {
    errors.push('Complaint description must be 2000 characters or fewer.');
  } else {
    data.description = description;
  }

  const priority = body.priority !== undefined ? sanitizeText(body.priority) : 'Medium';
  if (!COMPLAINT_PRIORITIES.includes(priority)) {
    errors.push(`Priority must be one of: ${COMPLAINT_PRIORITIES.join(', ')}.`);
  } else {
    data.priority = priority;
  }

  const status = body.status !== undefined ? sanitizeText(body.status) : 'Open';
  if (!COMPLAINT_STATUSES.includes(status)) {
    errors.push(`Status must be one of: ${COMPLAINT_STATUSES.join(', ')}.`);
  } else {
    data.status = status;
  }

  if (body.complaint_date !== undefined && body.complaint_date !== null && body.complaint_date !== '') {
    const complaintDate = sanitizeText(body.complaint_date);
    if (!isValidDateString(complaintDate)) {
      errors.push('Complaint date must be a valid date in YYYY-MM-DD format.');
    } else {
      data.complaint_date = complaintDate;
    }
  } else {
    data.complaint_date = new Date().toISOString().slice(0, 10);
  }

  if (errors.length > 0) {
    throw new AppError(400, errors[0], errors);
  }

  return data;
}

function validateComplaintUpdatePayload(body) {
  if (!body || typeof body !== 'object') {
    throw new AppError(400, 'Request body must be a JSON object.');
  }

  const errors = [];
  const data = {};

  if (body.status !== undefined) {
    const status = sanitizeText(body.status);
    if (!COMPLAINT_STATUSES.includes(status)) {
      errors.push(`Status must be one of: ${COMPLAINT_STATUSES.join(', ')}.`);
    } else {
      data.status = status;
    }
  }

  if (body.priority !== undefined) {
    const priority = sanitizeText(body.priority);
    if (!COMPLAINT_PRIORITIES.includes(priority)) {
      errors.push(`Priority must be one of: ${COMPLAINT_PRIORITIES.join(', ')}.`);
    } else {
      data.priority = priority;
    }
  }

  if (body.title !== undefined) {
    const title = sanitizeText(body.title);
    if (!title || title.length > 150) {
      errors.push('Complaint title must be between 1 and 150 characters.');
    } else {
      data.title = title;
    }
  }

  if (body.description !== undefined) {
    const description = sanitizeText(body.description);
    if (!description || description.length > 2000) {
      errors.push('Complaint description must be between 1 and 2000 characters.');
    } else {
      data.description = description;
    }
  }

  if (body.complaint_date !== undefined) {
    const complaintDate = sanitizeText(body.complaint_date);
    if (!isValidDateString(complaintDate)) {
      errors.push('Complaint date must be a valid date in YYYY-MM-DD format.');
    } else {
      data.complaint_date = complaintDate;
    }
  }

  if (Object.keys(data).length === 0 && errors.length === 0) {
    errors.push('Provide at least one field to update.');
  }

  if (errors.length > 0) {
    throw new AppError(400, errors[0], errors);
  }

  return data;
}

module.exports = {
  FACILITY_TYPES,
  CLEANLINESS_STATUSES,
  COMPLAINT_PRIORITIES,
  COMPLAINT_STATUSES,
  deriveInspectionStatus,
  deriveCleanlinessStatus,
  parsePositiveInt,
  isValidDateString,
  validateFacilityPayload,
  validateInspectionPayload,
  validateComplaintCreatePayload,
  validateComplaintUpdatePayload,
};
