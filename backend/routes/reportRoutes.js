const express = require('express');
const router = express.Router();
const {
  exportApplicationsPDF,
  exportApplicationsExcel,
  getReportsList
} = require('../controllers/reportController');

const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// Analytical report export endpoints
router.post('/export/pdf', protect, authorize('government', 'admin'), exportApplicationsPDF);
router.post('/export/excel', protect, authorize('government', 'admin'), exportApplicationsExcel);
router.get('/', protect, authorize('government', 'admin'), getReportsList);

module.exports = router;
