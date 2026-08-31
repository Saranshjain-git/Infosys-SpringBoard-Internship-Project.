const express = require('express');
const router = express.Router();
const {
  submitFeedback,
  getFeedbackTickets,
  respondToTicket,
  getFAQs
} = require('../controllers/feedbackController');

const { feedbackRules } = require('../validations/feedbackValidation');
const { validateFields } = require('../middleware/validationMiddleware');
const { protect, protectOptional } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// Public endpoints
router.get('/faqs', getFAQs);
router.post('/', protectOptional, feedbackRules, validateFields, submitFeedback);

// Private support desk management endpoints (Admin/Government)
router.get('/manage', protect, authorize('government', 'admin'), getFeedbackTickets);
router.patch('/manage/:id', protect, authorize('government', 'admin'), respondToTicket);

module.exports = router;
