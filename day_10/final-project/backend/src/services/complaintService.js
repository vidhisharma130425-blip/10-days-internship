const { pool } = require('../config/db');
const { AppError } = require('../middleware/errorHandler');

async function getAllComplaints({ facilityId, status, priority } = {}) {
  const conditions = [];
  const params = [];

  if (facilityId) {
    conditions.push('c.facility_id = ?');
    params.push(facilityId);
  }

  if (status && status.trim()) {
    conditions.push('c.status = ?');
    params.push(status.trim());
  }

  if (priority && priority.trim()) {
    conditions.push('c.priority = ?');
    params.push(priority.trim());
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const [rows] = await pool.query(
    `SELECT
       c.id,
       c.facility_id,
       f.name AS facility_name,
       f.location AS facility_location,
       f.type AS facility_type,
       c.title,
       c.description,
       c.priority,
       c.status,
       c.complaint_date,
       c.created_at,
       c.updated_at
     FROM complaints c
     INNER JOIN facilities f ON f.id = c.facility_id
     ${whereClause}
     ORDER BY c.complaint_date DESC, c.id DESC`,
    params
  );

  return rows;
}

async function getComplaintById(id) {
  const [rows] = await pool.query(
    `SELECT
       c.id,
       c.facility_id,
       f.name AS facility_name,
       f.location AS facility_location,
       f.type AS facility_type,
       c.title,
       c.description,
       c.priority,
       c.status,
       c.complaint_date,
       c.created_at,
       c.updated_at
     FROM complaints c
     INNER JOIN facilities f ON f.id = c.facility_id
     WHERE c.id = ?`,
    [id]
  );

  if (rows.length === 0) {
    throw new AppError(404, `Complaint with ID ${id} was not found.`);
  }

  return rows[0];
}

async function createComplaint(data) {
  const [facilityRows] = await pool.query('SELECT id FROM facilities WHERE id = ?', [
    data.facility_id,
  ]);
  if (facilityRows.length === 0) {
    throw new AppError(404, `Facility with ID ${data.facility_id} was not found.`);
  }

  const [result] = await pool.query(
    `INSERT INTO complaints (facility_id, title, description, priority, status, complaint_date)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      data.facility_id,
      data.title,
      data.description,
      data.priority,
      data.status,
      data.complaint_date,
    ]
  );

  return getComplaintById(result.insertId);
}

async function updateComplaint(id, data) {
  await getComplaintById(id);

  const allowedFields = ['title', 'description', 'priority', 'status', 'complaint_date'];
  const fields = [];
  const params = [];

  for (const field of allowedFields) {
    if (data[field] !== undefined) {
      fields.push(`${field} = ?`);
      params.push(data[field]);
    }
  }

  params.push(id);
  await pool.query(`UPDATE complaints SET ${fields.join(', ')} WHERE id = ?`, params);

  return getComplaintById(id);
}

module.exports = {
  getAllComplaints,
  getComplaintById,
  createComplaint,
  updateComplaint,
};
