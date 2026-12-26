const { pool } = require('../config/db');
const { AppError } = require('../middleware/errorHandler');

async function getAllFacilities({ search, type, status } = {}) {
  const conditions = [];
  const params = [];

  if (search && search.trim()) {
    const like = `%${search.trim()}%`;
    conditions.push('(name LIKE ? OR location LIKE ?)');
    params.push(like, like);
  }

  if (type && type.trim()) {
    conditions.push('type = ?');
    params.push(type.trim());
  }

  if (status && status.trim()) {
    conditions.push('cleanliness_status = ?');
    params.push(status.trim());
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const [rows] = await pool.query(
    `SELECT
       id,
       name,
       location,
       type,
       cleanliness_score,
       cleanliness_status,
       last_inspection_date,
       created_at,
       updated_at
     FROM facilities
     ${whereClause}
     ORDER BY created_at DESC, id DESC`,
    params
  );

  return rows;
}

async function getFacilityById(id) {
  const [rows] = await pool.query(
    `SELECT
       id,
       name,
       location,
       type,
       cleanliness_score,
       cleanliness_status,
       last_inspection_date,
       created_at,
       updated_at
     FROM facilities
     WHERE id = ?`,
    [id]
  );

  if (rows.length === 0) {
    throw new AppError(404, `Facility with ID ${id} was not found.`);
  }

  return rows[0];
}

async function createFacility(data) {
  const cleanlinessScore = data.cleanliness_score ?? null;
  const cleanlinessStatus = data.cleanliness_status ?? 'Pending';

  const [result] = await pool.query(
    `INSERT INTO facilities (name, location, type, cleanliness_score, cleanliness_status)
     VALUES (?, ?, ?, ?, ?)`,
    [data.name, data.location, data.type, cleanlinessScore, cleanlinessStatus]
  );

  return getFacilityById(result.insertId);
}

async function updateFacility(id, data) {
  // Confirm facility exists first
  await getFacilityById(id);

  const allowedFields = ['name', 'location', 'type', 'cleanliness_score', 'cleanliness_status'];
  const fields = [];
  const params = [];

  for (const field of allowedFields) {
    if (data[field] !== undefined) {
      fields.push(`${field} = ?`);
      params.push(data[field]);
    }
  }

  params.push(id);
  await pool.query(`UPDATE facilities SET ${fields.join(', ')} WHERE id = ?`, params);

  return getFacilityById(id);
}

async function deleteFacility(id) {
  const existing = await getFacilityById(id);
  await pool.query('DELETE FROM facilities WHERE id = ?', [id]);
  return existing;
}

module.exports = {
  getAllFacilities,
  getFacilityById,
  createFacility,
  updateFacility,
  deleteFacility,
};
