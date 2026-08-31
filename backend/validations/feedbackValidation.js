const { body } = require('express-validator');

const feedbackRules = [
  body('type')
    .isIn(['feedback', 'issue', 'help_desk', 'contact'])
    .withMessage('Inquiry type must be feedback, issue, help_desk, or contact.'),
  body('title')
    .notEmpty()
    .withMessage('Summary title is required.')
    .trim(),
  body('message')
    .notEmpty()
    .withMessage('Detail message is required.')
    .trim(),
  body('name')
    .optional()
    .trim(),
  body('email')
    .optional()
    .isEmail()
    .withMessage('Please supply a valid contact email.')
    .normalizeEmail(),
  body('rating')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be an integer between 1 and 5.'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'critical'])
    .withMessage('Priority must be low, medium, high, or critical.'),
  body('issueType')
    .optional()
    .trim()
];

module.exports = {
  feedbackRules
};
