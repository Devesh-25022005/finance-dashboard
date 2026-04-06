const db = require('../db/database');

// GET overall summary
const getSummary = (req, res) => {
  const totalIncome = db.prepare(`
    SELECT COALESCE(SUM(amount), 0) as total 
    FROM records WHERE type = 'income'
  `).get();

  const totalExpenses = db.prepare(`
    SELECT COALESCE(SUM(amount), 0) as total 
    FROM records WHERE type = 'expense'
  `).get();

  const netBalance = totalIncome.total - totalExpenses.total;

  res.json({
    total_income: totalIncome.total,
    total_expenses: totalExpenses.total,
    net_balance: netBalance
  });
};

// GET category wise totals
const getCategoryTotals = (req, res) => {
  const categories = db.prepare(`
    SELECT category, type,
    SUM(amount) as total,
    COUNT(*) as count
    FROM records
    GROUP BY category, type
    ORDER BY total DESC
  `).all();

  res.json({ categories });
};

// GET recent transactions
const getRecentActivity = (req, res) => {
  const recent = db.prepare(`
    SELECT * FROM records
    ORDER BY created_at DESC
    LIMIT 10
  `).all();

  res.json({ recent_activity: recent });
};

// GET monthly trends
const getMonthlyTrends = (req, res) => {
  const trends = db.prepare(`
    SELECT 
      strftime('%Y-%m', date) as month,
      type,
      SUM(amount) as total,
      COUNT(*) as count
    FROM records
    GROUP BY month, type
    ORDER BY month DESC
  `).all();

  res.json({ monthly_trends: trends });
};

module.exports = {
  getSummary,
  getCategoryTotals,
  getRecentActivity,
  getMonthlyTrends
};