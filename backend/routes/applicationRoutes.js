const express = require('express');
const router = express.Router();
const {
  applyForScheme,
  getCitizenApplications,
  getApplicationsForManagement,
  updateApplicationStatus
} = require('../controllers/applicationController');

const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Citizen application submissions (allows up to 5 document uploads)
router.post('/apply/:schemeId', protect, authorize('citizen'), upload.array('documents', 5), applyForScheme);
router.get('/my-applications', protect, authorize('citizen'), getCitizenApplications);

// Government/Admin review management
router.get('/manage', protect, authorize('government', 'admin'), getApplicationsForManagement);
router.patch('/manage/:id', protect, authorize('government', 'admin'), updateApplicationStatus);

module.exports = router;
