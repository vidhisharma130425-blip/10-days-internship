const { pool } = require('../config/db');

async function getDashboardStats() {
  const [
    [facilitySummaryRows],
    [inspectionCountRows],
    [complaintSummaryRows],
    [recentInspections],
    [recentComplaints],
  ] = await Promise.all([
    pool.query(
      `SELECT
         COUNT(*) AS totalFacilities,
         SUM(CASE WHEN cleanliness_status = 'Good' THEN 1 ELSE 0 END) AS goodFacilities,
         SUM(CASE WHEN cleanliness_status = 'Average' THEN 1 ELSE 0 END) AS averageFacilities,
         SUM(CASE WHEN cleanliness_status = 'Poor' THEN 1 ELSE 0 END) AS poorFacilities,
         SUM(CASE WHEN cleanliness_status = 'Pending' THEN 1 ELSE 0 END) AS pendingFacilities,
         ROUND(AVG(cleanliness_score), 1) AS averageCleanlinessScore
       FROM facilities`
    ),
    pool.query('SELECT COUNT(*) AS totalInspections FROM inspections'),
    pool.query(
      `SELECT
         COUNT(*) AS totalComplaints,
         SUM(CASE WHEN status = 'Open' THEN 1 ELSE 0 END) AS openComplaints,
         SUM(CASE WHEN status = 'In Progress' THEN 1 ELSE 0 END) AS inProgressComplaints,
         SUM(CASE WHEN status = 'Resolved' THEN 1 ELSE 0 END) AS resolvedComplaints
       FROM complaints`
    ),
    pool.query(
      `SELECT
         i.id,
         i.facility_id,
         f.name AS facility_name,
         f.type AS facility_type,
         i.inspector_name,
         i.inspection_date,
         i.cleanliness_score,
         i.status,
         i.remarks
       FROM inspections i
       INNER JOIN facilities f ON f.id = i.facility_id
       ORDER BY i.inspection_date DESC, i.id DESC
       LIMIT 5`
    ),
    pool.query(
      `SELECT
         c.id,
         c.facility_id,
         f.name AS facility_name,
         c.title,
         c.priority,
         c.status,
         c.complaint_date
       FROM complaints c
       INNER JOIN facilities f ON f.id = c.facility_id
       ORDER BY c.complaint_date DESC, c.id DESC
       LIMIT 5`
    ),
  ]);

  const facilitySummary = facilitySummaryRows[0] || {};
  const inspectionSummary = inspectionCountRows[0] || {};
  const complaintSummary = complaintSummaryRows[0] || {};

  return {
    totalFacilities: Number(facilitySummary.totalFacilities) || 0,
    totalInspections: Number(inspectionSummary.totalInspections) || 0,
    totalComplaints: Number(complaintSummary.totalComplaints) || 0,
    openComplaints: Number(complaintSummary.openComplaints) || 0,
    averageCleanlinessScore:
      facilitySummary.averageCleanlinessScore !== null &&
      facilitySummary.averageCleanlinessScore !== undefined
        ? Number(facilitySummary.averageCleanlinessScore)
        : null,
    facilitiesByCleanliness: {
      good: Number(facilitySummary.goodFacilities) || 0,
      average: Number(facilitySummary.averageFacilities) || 0,
      poor: Number(facilitySummary.poorFacilities) || 0,
      pending: Number(facilitySummary.pendingFacilities) || 0,
    },
    complaintsByStatus: {
      open: Number(complaintSummary.openComplaints) || 0,
      inProgress: Number(complaintSummary.inProgressComplaints) || 0,
      resolved: Number(complaintSummary.resolvedComplaints) || 0,
    },
    recentInspections,
    recentComplaints,
  };
}

module.exports = {
  getDashboardStats,
};
