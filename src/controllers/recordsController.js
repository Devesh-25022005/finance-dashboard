const db = require('../db/database');

// CREATE a record (admin only)
const createRecord = (req, res) => {
  const { amount, type, category, date, notes } = req.body;

  // Validation
  if (!amount || !type || !category || !date) {
    return res.status(400).json({ error: 'Amount, type, category and date are required' });
  }

  if (!['income', 'expense'].includes(type)) {
    return res.status(400).json({ error: 'Type must be income or expense' });
  }

  if (isNaN(amount) || amount <= 0) {
    return res.status(400).json({ error: 'Amount must be a positive number' });
  }

  const stmt = db.prepare(`
    INSERT INTO records (amount, type, category, date, notes, created_by)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const result = stmt.run(amount, type, category, date, notes || null, req.user.id);

  res.status(201).json({
    message: 'Record created successfully',
    record: {
      id: result.lastInsertRowid,
      amount,
      type,
      category,
      date,
      notes: notes || null
    }
  });
};

// GET all records with filters (admin + analyst)
const getRecords = (req, res) => {
  const { type, category, start_date, end_date } = req.query;

  let query = 'SELECT * FROM records WHERE 1=1';
  const params = [];

  if (type) {
    query += ' AND type = ?';
    params.push(type);
  }

  if (category) {
    query += ' AND category = ?';
    params.push(category);
  }

  if (start_date) {
    query += ' AND date >= ?';
    params.push(start_date);
  }

  if (end_date) {
    query += ' AND date <= ?';
    params.push(end_date);
  }

  query += ' ORDER BY date DESC';

  const records = db.prepare(query).all(...params);

  res.json({
    count: records.length,
    records
  });
};

// GET single record (admin + analyst)
const getRecordById = (req, res) => {
  const { id } = req.params;

  const record = db.prepare('SELECT * FROM records WHERE id = ?').get(id);

  if (!record) {
    return res.status(404).json({ error: 'Record not found' });
  }

  res.json({ record });
};

// UPDATE a record (admin only)
const updateRecord = (req, res) => {
  const { id } = req.params;
  const { amount, type, category, date, notes } = req.body;

  const record = db.prepare('SELECT * FROM records WHERE id = ?').get(id);
  if (!record) {
    return res.status(404).json({ error: 'Record not found' });
  }

  if (type && !['income', 'expense'].includes(type)) {
    return res.status(400).json({ error: 'Type must be income or expense' });
  }

  if (amount && (isNaN(amount) || amount <= 0)) {
    return res.status(400).json({ error: 'Amount must be a positive number' });
  }

  const stmt = db.prepare(`
    UPDATE records SET
      amount = COALESCE(?, amount),
      type = COALESCE(?, type),
      category = COALESCE(?, category),
      date = COALESCE(?, date),
      notes = COALESCE(?, notes)
    WHERE id = ?
  `);

  stmt.run(amount || null, type || null, category || null, date || null, notes || null, id);

  const updatedRecord = db.prepare('SELECT * FROM records WHERE id = ?').get(id);

  res.json({
    message: 'Record updated successfully',
    record: updatedRecord
  });
};

// DELETE a record (admin only)
const deleteRecord = (req, res) => {
  const { id } = req.params;

  const record = db.prepare('SELECT * FROM records WHERE id = ?').get(id);
  if (!record) {
    return res.status(404).json({ error: 'Record not found' });
  }

  db.prepare('DELETE FROM records WHERE id = ?').run(id);

  res.json({ message: 'Record deleted successfully' });
};

module.exports = {
  createRecord,
  getRecords,
  getRecordById,
  updateRecord,
  deleteRecord
};