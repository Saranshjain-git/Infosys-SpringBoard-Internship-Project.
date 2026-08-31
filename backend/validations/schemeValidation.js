const { body } = require('express-validator');

const schemeRules = [
  body('title')
    .notEmpty()
    .withMessage('Scheme title is required.')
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
  body('category')
    .if((value, { req }) => req.body.status !== 'Draft')
    .notEmpty()
    .withMessage('Category category is required.')
    .trim(),
  body('deadline')
    .if((value, { req }) => req.body.status !== 'Draft')
    .notEmpty()
    .withMessage('Deadline info is required.')
    .trim(),
  body('benefit')
    .if((value, { req }) => req.body.status !== 'Draft')
    .notEmpty()
    .withMessage('Benefit statement is required.')
    .trim(),
  body('policy')
    .optional()
    .isMongoId()
    .withMessage('Linked Policy reference must be a valid Mongo ObjectId.')
];

const updateSchemeRules = [
  body('title')
    .optional()
    .notEmpty()
    .withMessage('Scheme title is required.')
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
  body('category')
    .optional()
    .notEmpty()
    .withMessage('Category category is required.')
    .trim(),
  body('deadline')
    .optional()
    .notEmpty()
    .withMessage('Deadline info is required.')
    .trim(),
  body('benefit')
    .optional()
    .notEmpty()
    .withMessage('Benefit statement is required.')
    .trim(),
  body('policy')
    .optional()
    .isMongoId()
    .withMessage('Linked Policy reference must be a valid Mongo ObjectId.'),
  body('status')
    .optional()
    .isIn(['Draft', 'Pending', 'Published', 'Rejected', 'Open', 'Closed'])
    .withMessage('Invalid status value.')
];

module.exports = {
  schemeRules,
  updateSchemeRules
};
