const { pool } = require('../config/db');
const { AppError } = require('../middleware/errorHandler');
const { deriveCleanlinessStatus } = require('../middleware/validators');

async function getAllInspections({ facilityId } = {}) {
  const conditions = [];
  const params = [];

  if (facilityId) {
    conditions.push('i.facility_id = ?');
    params.push(facilityId);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const [rows] = await pool.query(
    `SELECT
       i.id,
       i.facility_id,
       f.name AS facility_name,
       f.location AS facility_location,
       f.type AS facility_type,
       i.inspector_name,
       i.inspection_date,
       i.cleanliness_score,
       i.status,
       i.remarks,
       i.created_at,
       i.updated_at
     FROM inspections i
     INNER JOIN facilities f ON f.id = i.facility_id
     ${whereClause}
     ORDER BY i.inspection_date DESC, i.id DESC`,
    params
  );

  return rows;
}

async function getInspectionById(id) {
  const [rows] = await pool.query(
    `SELECT
       i.id,
       i.facility_id,
       f.name AS facility_name,
       f.location AS facility_location,
       f.type AS facility_type,
       i.inspector_name,
       i.inspection_date,
       i.cleanliness_score,
       i.status,
       i.remarks,
       i.created_at,
       i.updated_at
     FROM inspections i
     INNER JOIN facilities f ON f.id = i.facility_id
     WHERE i.id = ?`,
    [id]
  );

  if (rows.length === 0) {
    throw new AppError(404, `Inspection with ID ${id} was not found.`);
  }

  return rows[0];
}

async function createInspection(data) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [facilityRows] = await connection.query(
      'SELECT id FROM facilities WHERE id = ? FOR UPDATE',
      [data.facility_id]
    );
    if (facilityRows.length === 0) {
      throw new AppError(404, `Facility with ID ${data.facility_id} was not found.`);
    }

    const [insertResult] = await connection.query(
      `INSERT INTO inspections
         (facility_id, inspector_name, inspection_date, cleanliness_score, status, remarks)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        data.facility_id,
        data.inspector_name,
        data.inspection_date,
        data.cleanliness_score,
        data.status,
        data.remarks,
      ]
    );

    // Sync facility summary from the chronologically latest inspection
    const [latestRows] = await connection.query(
      `SELECT cleanliness_score, inspection_date
       FROM inspections
       WHERE facility_id = ?
       ORDER BY inspection_date DESC, id DESC
       LIMIT 1`,
      [data.facility_id]
    );

    if (latestRows.length > 0) {
      const latest = latestRows[0];
      const latestStatus = deriveCleanlinessStatus(latest.cleanliness_score);
      await connection.query(
        `UPDATE facilities
         SET cleanliness_score = ?,
             cleanliness_status = ?,
             last_inspection_date = ?
         WHERE id = ?`,
        [latest.cleanliness_score, latestStatus, latest.inspection_date, data.facility_id]
      );
    }

    await connection.commit();
    return getInspectionById(insertResult.insertId);
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
}

module.exports = {
  getAllInspections,
  getInspectionById,
  createInspection,
};
