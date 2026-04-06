const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth');
const {
  createRecord,
  getRecords,
  getRecordById,
  updateRecord,
  deleteRecord
} = require('../controllers/recordsController');

// Admin only — create, update, delete
router.post('/', authenticate, authorize('admin'), createRecord);
router.put('/:id', authenticate, authorize('admin'), updateRecord);
router.delete('/:id', authenticate, authorize('admin'), deleteRecord);

// Admin + Analyst — view records
router.get('/', authenticate, authorize('admin', 'analyst'), getRecords);
router.get('/:id', authenticate, authorize('admin', 'analyst'), getRecordById);

module.exports = router;