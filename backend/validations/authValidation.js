const { body } = require('express-validator');

const registerRules = [
  body('name')
    .notEmpty()
    .withMessage('Name is required.')
    .trim(),
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email address.')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long.'),
  body('phone')
    .optional()
    .trim(),
  body('role')
    .optional()
    .isIn(['citizen', 'government', 'admin'])
    .withMessage('Role must be citizen, government, or admin.'),
  body('department')
    .optional()
    .isString()
    .trim(),
  body('state')
    .optional()
    .isString()
    .trim(),
  body('city')
    .optional()
    .isString()
    .trim(),
  body('dob')
    .optional()
    .isString()
    .trim(),
  body('gender')
    .optional()
    .isString()
    .trim(),
  body('category')
    .optional()
    .isString()
    .trim(),
  body('occupation')
    .optional()
    .isString()
    .trim(),
  body('disability')
    .optional()
    .isString()
    .trim()
];

const loginRules = [
  body('email')
    .isEmail()
    .withMessage('Please enter a valid email address.')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Password is required.')
];

const verifyOtpRules = [
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email.')
    .normalizeEmail(),
  body('otp')
    .isLength({ min: 6, max: 6 })
    .withMessage('OTP must be exactly 6 digits.')
    .isNumeric()
    .withMessage('OTP must contain only numbers.')
];

const forgotPasswordRules = [
  body('email')
    .isEmail()
    .withMessage('Please enter a valid email address.')
    .normalizeEmail()
];

const resetPasswordRules = [
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long.')
];

module.exports = {
  registerRules,
  loginRules,
  verifyOtpRules,
  forgotPasswordRules,
  resetPasswordRules
};
