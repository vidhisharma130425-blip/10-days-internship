const dashboardService = require('../services/dashboardService');

async function getStats(_req, res) {
  const stats = await dashboardService.getDashboardStats();
  res.json({ success: true, data: stats });
}

module.exports = {
  getStats,
};
