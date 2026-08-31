const express = require('express');
const router = express.Router();
const {
  getPublishedPolicies,
  getPolicyById,
  searchPolicies,
  comparePolicies,
  checkEligibility,
  savePolicy,
  unsavePolicy,
  getSavedPolicies,
  getSearchHistoryCount,
  getPublicStats,
  createPolicy,
  updatePolicy,
  deletePolicy,
  publishPolicy,
  downloadPolicyPDF,
  getPolicyVersions,
  restorePolicyVersion
} = require('../controllers/policyController');

const { policyRules, updatePolicyRules } = require('../validations/policyValidation');
const { validateFields } = require('../middleware/validationMiddleware');
const { protect, protectOptional } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// Public Policy Discovery Routes
router.get('/public-stats', getPublicStats);
router.get('/', protectOptional, getPublishedPolicies);
router.post('/search', protectOptional, searchPolicies);
router.post('/compare', comparePolicies);
router.post('/check-eligibility', protectOptional, checkEligibility);
router.get('/saved', protect, authorize('citizen'), getSavedPolicies);
router.get('/search-history/count', protect, authorize('citizen'), getSearchHistoryCount);
router.get('/:id/pdf', protect, downloadPolicyPDF);
router.get('/:id', getPolicyById);

// Private Bookmark Routes
router.post('/:id/save', protect, authorize('citizen'), savePolicy);
router.delete('/:id/unsave', protect, authorize('citizen'), unsavePolicy);

// Government/Admin Policy Management Routes
router.post('/manage', protect, authorize('government', 'admin'), policyRules, validateFields, createPolicy);
router.put('/manage/:id', protect, authorize('government', 'admin'), updatePolicyRules, validateFields, updatePolicy);
router.delete('/manage/:id', protect, authorize('government', 'admin'), deletePolicy);
router.patch('/manage/:id/publish', protect, authorize('government', 'admin'), publishPolicy);
router.get('/manage/:id/versions', protect, authorize('government', 'admin'), getPolicyVersions);
router.post('/manage/:id/versions/:versionId/restore', protect, authorize('government', 'admin'), restorePolicyVersion);

module.exports = router;
