const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth');
const {
  getSummary,
  getCategoryTotals,
  getRecentActivity,
  getMonthlyTrends
} = require('../controllers/dashboardController');

// Analyst and admin can access dashboard
router.get('/summary', authenticate, authorize('admin', 'analyst'), getSummary);
router.get('/categories', authenticate, authorize('admin', 'analyst'), getCategoryTotals);
router.get('/recent', authenticate, authorize('admin', 'analyst'), getRecentActivity);
router.get('/trends', authenticate, authorize('admin', 'analyst'), getMonthlyTrends);

module.exports = router;