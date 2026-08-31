const User = require('../models/User');
const Role = require('../models/Role');
const AuditLog = require('../models/AuditLog');
const Notification = require('../models/Notification');
const { generateOTP } = require('../utils/otpGenerator');
const { sendOTPEmail, sendResetPasswordEmail } = require('../services/mailService');
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require('../utils/tokenHelper');
const crypto = require('crypto');

// @desc    Register a new user (Citizen/Officer/Admin)
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res, next) => {
  const { name, email, password, phone, role, department, state, city, dob, gender, category, occupation, disability } = req.body;

  try {
    // 1. Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'A user with this email address already exists.'
      });
    }

    // Resolve department reference if role is government
    let resolvedDept = undefined;
    if (role === 'government' && department) {
      const mongoose = require('mongoose');
      const Department = require('../models/Department');
      const foundDept = await Department.findOne({
        $or: [
          { name: department },
          { ministry: department },
          { code: department }
        ]
      });
      if (foundDept) {
        resolvedDept = foundDept._id;
      } else if (mongoose.Types.ObjectId.isValid(department)) {
        resolvedDept = department;
      }
    }

    // 2. Generate secure 6-digit OTP and set expiry (10 minutes)
    const otp = generateOTP();
    const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 mins

    // 3. Create User in inactive state
    const user = new User({
      name,
      email,
      password,
      phone,
      role: role || 'citizen',
      department: resolvedDept,
      state,
      city,
      dob,
      gender,
      category,
      occupation,
      disability,
      isVerified: false,
      status: 'Inactive',
      otp,
      otpExpiresAt
    });

    // Resolve Role Reference if present
    const roleDb = await Role.findOne({ name: user.role });
    if (roleDb) {
      user.roleRef = roleDb._id;
    }

    await user.save();

    // 4. Send actual email with OTP
    await sendOTPEmail(user.email, user.name, otp);

    res.status(201).json({
      success: true,
      message: 'Registration successful! Please check your email for the OTP verification code.'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify OTP to activate account
// @route   POST /api/auth/verify-otp
// @access  Public
const verifyOTP = async (req, res, next) => {
  const { email, otp } = req.body;

  try {
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (user.isVerified) {
      return res.status(400).json({ success: false, message: 'Email is already verified.' });
    }

    // Check OTP match and expiry
    if (user.otp !== otp) {
      return res.status(400).json({ success: false, message: 'Invalid OTP code.' });
    }

    if (new Date() > user.otpExpiresAt) {
      return res.status(400).json({ success: false, message: 'OTP code has expired. Please request a new one.' });
    }

    // Activate User
    user.isVerified = true;
    user.status = 'Active';
    user.otp = undefined;
    user.otpExpiresAt = undefined;
    await user.save();

    await Notification.create({
      user: user._id,
      type: 'system',
      title: 'Account Created',
      message: `Welcome to PolicyGPT, ${user.name}! Your account has been created successfully.`,
      priority: 'medium'
    });

    // Generate tokens
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    // Audit Log entry
    await AuditLog.create({
      userId: user._id,
      user: user.name,
      role: user.role,
      action: 'Account Verified',
      resource: `User ID: ${user._id}`,
      ip: req.ip,
      severity: 'success'
    });

    res.status(200).json({
      success: true,
      message: 'Account verified and activated successfully!',
      accessToken,
      refreshToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
        phone: user.phone,
        state: user.state,
        city: user.city,
        dob: user.dob,
        gender: user.gender,
        category: user.category,
        occupation: user.occupation,
        disability: user.disability,
        department: user.department,
        age: user.age,
        income: user.income,
        land: user.land,
        education: user.education,
        hasCheckedEligibility: user.hasCheckedEligibility,
        eligibilityResults: user.eligibilityResults
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Resend registration OTP
// @route   POST /api/auth/resend-otp
// @access  Public
const resendOTP = async (req, res, next) => {
  const { email } = req.body;

  try {
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (user.isVerified) {
      return res.status(400).json({ success: false, message: 'Account is already verified.' });
    }

    const otp = generateOTP();
    user.otp = otp;
    user.otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    await sendOTPEmail(user.email, user.name, otp);

    res.status(200).json({
      success: true,
      message: 'A new OTP code has been sent to your email.'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res, next) => {
  const { email, password } = req.body;

  try {
    // 1. Fetch user by email (case-insensitive)
    const user = await User.findOne({ email: email.toLowerCase() }).populate('department').populate({ path: 'eligibilityResults', match: { status: { $in: ['Published', 'Open', 'Active'] } } });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    // 2. Verify password first
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    // 3. Reject Suspended accounts
    if (user.status === 'Suspended') {
      return res.status(403).json({ success: false, message: 'Your account has been suspended.' });
    }

    // 4. Auto-verify on first successful login if unverified (for migrated/existing users)
    if (!user.isVerified) {
      user.isVerified = true;
      if (user.status === 'Inactive') {
        user.status = 'Active';
      }
      await user.save();
    }

    // 5. Generate tokens
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    await Notification.create({
      user: user._id,
      type: 'system',
      title: 'Login Successful',
      message: `Login successful. Welcome back, ${user.name}!`,
      priority: 'low'
    });

    // 6. Audit Log
    await AuditLog.create({
      userId: user._id,
      user: user.name,
      role: user.role,
      action: 'User Login',
      resource: `User ID: ${user._id}`,
      ip: req.ip,
      severity: 'info'
    });

    res.status(200).json({
      success: true,
      message: 'Login successful.',
      accessToken,
      refreshToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
        phone: user.phone,
        state: user.state,
        city: user.city,
        dob: user.dob,
        gender: user.gender,
        category: user.category,
        occupation: user.occupation,
        disability: user.disability,
        department: user.department,
        age: user.age,
        income: user.income,
        land: user.land,
        education: user.education,
        hasCheckedEligibility: user.hasCheckedEligibility,
        eligibilityResults: user.eligibilityResults
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Refresh access token
// @route   POST /api/auth/refresh-token
// @access  Public
const refreshToken = async (req, res, next) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return res.status(401).json({ success: false, message: 'Refresh token is missing.' });
  }

  try {
    const decoded = verifyRefreshToken(refreshToken);
    const user = await User.findById(decoded.id);
    
    if (!user) {
      return res.status(401).json({ success: false, message: 'User not found.' });
    }

    if (user.status === 'Suspended') {
      return res.status(403).json({ success: false, message: 'User account is suspended.' });
    }

    const newAccessToken = generateAccessToken(user);
    res.status(200).json({
      success: true,
      accessToken: newAccessToken
    });
  } catch (error) {
    res.status(401).json({ success: false, message: 'Invalid or expired refresh token.' });
  }
};

// @desc    Forgot Password
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = async (req, res, next) => {
  const { email } = req.body;

  try {
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      // Security practice: do not leak if email does not exist, return 200
      return res.status(200).json({
        success: true,
        message: 'If the email exists in our records, a reset link will be sent shortly.'
      });
    }

    // Generate reset token and hash it
    const resetToken = crypto.randomBytes(20).toString('hex');
    user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    user.resetPasswordExpires = Date.now() + 10 * 60 * 1000; // 10 minutes
    await user.save();

    // Create reset URL pointing to the frontend Reset Password page
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    const resetUrl = `${frontendUrl}/reset-password/${resetToken}`;

    await sendResetPasswordEmail(user.email, user.name, resetUrl);

    res.status(200).json({
      success: true,
      message: 'Password reset link sent to email.'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reset Password
// @route   POST /api/auth/reset-password/:resetToken
// @access  Public
const resetPassword = async (req, res, next) => {
  const { resetToken } = req.params;
  const { password } = req.body;

  try {
    const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid or expired reset token.' });
    }

    // Set new password
    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    await Notification.create({
      user: user._id,
      type: 'system',
      title: 'Password Changed',
      message: 'Your password has been reset successfully.',
      priority: 'medium'
    });

    await AuditLog.create({
      userId: user._id,
      user: user.name,
      role: user.role,
      action: 'Password Reset Successful',
      resource: `User ID: ${user._id}`,
      ip: req.ip,
      severity: 'success'
    });

    res.status(200).json({
      success: true,
      message: 'Password reset successful! You can now log in with your new password.'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Logout
// @route   POST /api/auth/logout
// @access  Private
const logout = async (req, res, next) => {
  try {
    // Refresh token deletion logic can go here if we save it in DB/Redis.
    // For stateless JWT logout, we inform the client.
    if (req.user) {
      await AuditLog.create({
        userId: req.user._id,
        user: req.user.name,
        role: req.user.role,
        action: 'User Logout',
        resource: `User ID: ${req.user._id}`,
        ip: req.ip,
        severity: 'info'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Logged out successfully.'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/profile
// @access  Private
const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).populate('department').populate({ path: 'eligibilityResults', match: { status: { $in: ['Published', 'Open', 'Active'] } } });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
        phone: user.phone,
        state: user.state,
        city: user.city,
        dob: user.dob,
        gender: user.gender,
        category: user.category,
        occupation: user.occupation,
        disability: user.disability,
        department: user.department,
        age: user.age,
        income: user.income,
        land: user.land,
        education: user.education,
        hasCheckedEligibility: user.hasCheckedEligibility,
        eligibilityResults: user.eligibilityResults
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = async (req, res, next) => {
  const { name, phone, state, city, dob, gender, category, occupation, disability } = req.body;
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (name !== undefined) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (state !== undefined) user.state = state;
    if (city !== undefined) user.city = city;
    if (dob !== undefined) user.dob = dob;
    if (gender !== undefined) user.gender = gender;
    if (category !== undefined) user.category = category;
    if (occupation !== undefined) user.occupation = occupation;
    if (disability !== undefined) user.disability = disability;

    await user.save();
    await user.populate('department');
    await user.populate({ path: 'eligibilityResults', match: { status: { $in: ['Published', 'Open', 'Active'] } } });

    await Notification.create({
      user: user._id,
      type: 'system',
      title: 'Profile Updated',
      message: 'Your profile details have been updated successfully.',
      priority: 'low'
    });

    await AuditLog.create({
      userId: user._id,
      user: user.name,
      role: user.role,
      action: 'Profile Updated',
      resource: `User ID: ${user._id}`,
      ip: req.ip,
      severity: 'info'
    });

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
        phone: user.phone,
        state: user.state,
        city: user.city,
        dob: user.dob,
        gender: user.gender,
        category: user.category,
        occupation: user.occupation,
        disability: user.disability,
        department: user.department,
        age: user.age,
        income: user.income,
        land: user.land,
        education: user.education,
        hasCheckedEligibility: user.hasCheckedEligibility,
        eligibilityResults: user.eligibilityResults
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Change user password
// @route   PUT /api/auth/change-password
// @access  Private
const changePassword = async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;

  try {
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Please provide current and new passwords.' });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Incorrect current password.' });
    }

    user.password = newPassword;
    await user.save();

    await AuditLog.create({
      userId: user._id,
      user: user.name,
      role: user.role,
      action: 'Password Changed',
      resource: `User ID: ${user._id}`,
      ip: req.ip,
      severity: 'warning'
    });

    res.status(200).json({
      success: true,
      message: 'Password changed successfully.'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user activity logs
// @route   GET /api/auth/activity
// @access  Private
const getUserActivity = async (req, res, next) => {
  try {
    const logs = await AuditLog.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(50);
    res.status(200).json({ success: true, count: logs.length, data: logs });
  } catch (error) {
    next(error);
  }
};

module.exports = {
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
};
