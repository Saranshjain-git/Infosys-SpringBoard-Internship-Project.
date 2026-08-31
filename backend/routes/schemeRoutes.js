const express = require('express');
const router = express.Router();
const {
  getPublishedSchemes,
  getSchemeById,
  createScheme,
  updateScheme,
  deleteScheme,
  saveScheme,
  unsaveScheme,
  getSavedSchemes
} = require('../controllers/schemeController');

const { schemeRules, updateSchemeRules } = require('../validations/schemeValidation');
const { validateFields } = require('../middleware/validationMiddleware');
const { protect, protectOptional } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// Public Scheme Discovery
router.get('/', protectOptional, getPublishedSchemes);
router.get('/saved', protect, authorize('citizen'), getSavedSchemes);
router.get('/:id', protectOptional, getSchemeById);

// Private Bookmark Routes
router.post('/:id/save', protect, authorize('citizen'), saveScheme);
router.delete('/:id/unsave', protect, authorize('citizen'), unsaveScheme);

// Government/Admin Scheme management
router.post('/manage', protect, authorize('government', 'admin'), schemeRules, validateFields, createScheme);
router.put('/manage/:id', protect, authorize('government', 'admin'), updateSchemeRules, validateFields, updateScheme);
router.delete('/manage/:id', protect, authorize('government', 'admin'), deleteScheme);

module.exports = router;
