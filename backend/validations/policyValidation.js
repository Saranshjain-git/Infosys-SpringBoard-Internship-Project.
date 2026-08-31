const { body } = require('express-validator');

const policyRules = [
  body('title')
    .notEmpty()
    .withMessage('Title is required.')
    .trim(),
  body('description')
    .if((value, { req }) => req.body.status !== 'Draft')
    .notEmpty()
    .withMessage('Description is required.'),
  body('category')
    .if((value, { req }) => req.body.status !== 'Draft')
    .notEmpty()
    .withMessage('Category is required.')
    .trim(),
  body('ministry')
    .if((value, { req }) => req.body.status !== 'Draft')
    .notEmpty()
    .withMessage('Ministry is required.')
    .trim(),
  body('department')
    .if((value, { req }) => req.body.status !== 'Draft')
    .notEmpty()
    .withMessage('Department is required.')
    .trim(),
  body('eligibility')
    .if((value, { req }) => req.body.status !== 'Draft')
    .isArray()
    .withMessage('Eligibility criteria must be an array of strings.'),
  body('benefits')
    .if((value, { req }) => req.body.status !== 'Draft')
    .notEmpty()
    .withMessage('Benefits information is required.'),
  body('applicationProcess')
    .if((value, { req }) => req.body.status !== 'Draft')
    .notEmpty()
    .withMessage('Application process instructions are required.')
];

const updatePolicyRules = [
  body('title')
    .optional()
    .notEmpty()
    .withMessage('Title is required.')
    .trim(),
  body('description')
    .optional()
    .notEmpty()
    .withMessage('Description is required.'),
  body('category')
    .optional()
    .notEmpty()
    .withMessage('Category is required.')
    .trim(),
  body('ministry')
    .optional()
    .notEmpty()
    .withMessage('Ministry is required.')
    .trim(),
  body('department')
    .optional()
    .notEmpty()
    .withMessage('Department is required.')
    .trim(),
  body('eligibility')
    .optional()
    .isArray()
    .withMessage('Eligibility criteria must be an array of strings.'),
  body('benefits')
    .optional()
    .notEmpty()
    .withMessage('Benefits information is required.'),
  body('applicationProcess')
    .optional()
    .notEmpty()
    .withMessage('Application process instructions are required.'),
  body('status')
    .optional()
    .isIn(['Draft', 'Pending', 'Published', 'Archived', 'Rejected'])
    .withMessage('Invalid status value.')
];

module.exports = {
  policyRules,
  updatePolicyRules
};
