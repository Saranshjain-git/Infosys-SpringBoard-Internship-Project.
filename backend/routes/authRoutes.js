const express = require('express');
const router = express.Router();
const {
  register,
  verifyOTP,
  resendOTP,
  login,
  refreshToken,
  forgotPassword,
  resetPassword,
  logout,
  getProfile,
  updateProfile,
  changePassword,
  getUserActivity
} = require('../controllers/authController');

const {
  registerRules,
  loginRules,
  verifyOtpRules,
  forgotPasswordRules,
  resetPasswordRules
} = require('../validations/authValidation');

const { validateFields } = require('../middleware/validationMiddleware');
const { authLimiter } = require('../middleware/rateLimiter');
const { protect } = require('../middleware/authMiddleware');

// Auth endpoints
router.post('/register', authLimiter, registerRules, validateFields, register);
router.post('/verify-otp', authLimiter, verifyOtpRules, validateFields, verifyOTP);
router.post('/resend-otp', authLimiter, resendOTP);
router.post('/login', authLimiter, loginRules, validateFields, login);
router.post('/refresh-token', refreshToken);
router.post('/forgot-password', forgotPasswordRules, validateFields, forgotPassword);
router.post('/reset-password/:resetToken', resetPasswordRules, validateFields, resetPassword);
router.post('/logout', protect, logout);
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.put('/change-password', protect, changePassword);
router.get('/activity', protect, getUserActivity);

module.exports = router;
