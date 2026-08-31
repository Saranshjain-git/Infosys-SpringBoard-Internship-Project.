const express = require('express');
const router = express.Router();
const {
  getUsers,
  updateUserStatus,
  updateUser,
  getDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
  getAuditLogs,
  getSystemAnalytics
} = require('../controllers/adminController');

const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// User Management (Admin Only)
router.get('/users', protect, authorize('admin'), getUsers);
router.patch('/users/:id/status', protect, authorize('admin'), updateUserStatus);
router.put('/users/:id', protect, authorize('admin'), updateUser);

// Department Management (Admin/Government)
router.get('/departments', protect, authorize('admin', 'government'), getDepartments);
router.post('/departments', protect, authorize('admin'), createDepartment);
router.put('/departments/:id', protect, authorize('admin'), updateDepartment);
router.delete('/departments/:id', protect, authorize('admin'), deleteDepartment);

// Security & Logs (Admin Only)
router.get('/audit-logs', protect, authorize('admin'), getAuditLogs);

// System-wide Dashboard Analytics (Admin/Government)
router.get('/analytics', protect, authorize('admin', 'government'), getSystemAnalytics);

module.exports = router;
