const Application = require('../models/Application');
const Scheme = require('../models/Scheme');
const Notification = require('../models/Notification');
const AuditLog = require('../models/AuditLog');
const { sendNotificationEmail } = require('../services/mailService');

// @desc    Submit a scheme application
// @route   POST /api/applications/apply/:schemeId
// @access  Private (Citizen)
const applyForScheme = async (req, res, next) => {
  const schemeDbId = req.params.schemeId;

  try {
    // 1. Verify scheme exists and is open
    const scheme = await Scheme.findById(schemeDbId);
    if (!scheme) {
      return res.status(404).json({ success: false, message: 'Scheme not found.' });
    }

    if (scheme.status === 'Closed') {
      return res.status(400).json({ success: false, message: 'Applications for this scheme are closed.' });
    }

    // 2. Prevent duplicate application for the same scheme by this user
    const existingApp = await Application.findOne({ user: req.user._id, scheme: scheme._id });
    if (existingApp) {
      return res.status(400).json({ success: false, message: 'You have already applied for this scheme.' });
    }

    // 3. Process uploaded files
    const documentUrls = [];
    if (req.files && Array.isArray(req.files)) {
      req.files.forEach(file => {
        documentUrls.push({
          name: file.originalname,
          url: `/uploads/${file.filename}` // Local file path accessible via static middleware
        });
      });
    }

    // 4. Create application
    const application = new Application({
      user: req.user._id,
      scheme: scheme._id,
      documentUrls,
      status: 'Pending'
    });

    await application.save();

    // 5. Increment applicants count in Scheme
    scheme.applicantsCount += 1;
    await scheme.save();

    if (scheme.policy) {
      const Policy = require('../models/Policy');
      await Policy.findByIdAndUpdate(scheme.policy, { $inc: { applicationsCount: 1 } });
    }

    // 6. Log Audit
    await AuditLog.create({
      userId: req.user._id,
      user: req.user.name,
      role: req.user.role,
      action: 'Applied for Scheme',
      resource: `Scheme: ${scheme.title}, Application ID: ${application.applicationId}`,
      ip: req.ip,
      severity: 'info'
    });

    // 7. Create In-App Notification
    await Notification.create({
      user: req.user._id,
      type: 'application',
      title: 'Application Submitted',
      message: `Your application for the scheme "${scheme.title}" has been successfully submitted and is under review.`,
      priority: 'high'
    });

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully!',
      data: application
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current citizen's applications
// @route   GET /api/applications/my-applications
// @access  Private (Citizen)
const getCitizenApplications = async (req, res, next) => {
  try {
    const applications = await Application.find({ user: req.user._id })
      .populate('scheme')
      .sort({ submittedAt: -1 });

    res.status(200).json({
      success: true,
      count: applications.length,
      data: applications
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all applications (Government/Admin)
// @route   GET /api/applications/manage
// @access  Private (Government/Admin)
const getApplicationsForManagement = async (req, res, next) => {
  try {
    const { status, schemeId } = req.query;
    let query = {};

    if (status) query.status = status;
    if (schemeId) query.scheme = schemeId;

    const applications = await Application.find(query)
      .populate('user', 'name email phone')
      .populate('scheme', 'title ministry department category')
      .sort({ submittedAt: -1 });

    res.status(200).json({
      success: true,
      count: applications.length,
      data: applications
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Process/Update application status (Government/Admin)
// @route   PATCH /api/applications/manage/:id
// @access  Private (Government/Admin)
const updateApplicationStatus = async (req, res, next) => {
  const { status, remarks } = req.body;

  try {
    const application = await Application.findById(req.params.id)
      .populate('user', 'name email')
      .populate('scheme', 'title');
      
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found.' });
    }

    application.status = status;
    application.remarks = remarks || '';
    application.statusUpdatedAt = Date.now();
    application.processedBy = req.user._id;

    await application.save();

    // Log Audit
    await AuditLog.create({
      userId: req.user._id,
      user: req.user.name,
      role: req.user.role,
      action: `Application ${status}`,
      resource: `Application ID: ${application.applicationId}`,
      ip: req.ip,
      severity: status === 'Approved' ? 'success' : status === 'Rejected' ? 'error' : 'info'
    });

    // Create In-App Notification
    await Notification.create({
      user: application.user._id,
      type: 'application',
      title: `Application ${status}`,
      message: `Your application status for "${application.scheme.title}" has been updated to "${status}". Remarks: ${remarks || 'None'}`,
      priority: 'high'
    });

    // Send Email notification
    try {
      await sendNotificationEmail(
        application.user.email,
        application.user.name,
        `Application Update: ${status}`,
        `Your application (ID: ${application.applicationId}) for the scheme "${application.scheme.title}" has been processed. New status: ${status}. Remarks: ${remarks || 'No remarks provided.'}`
      );
    } catch (mailError) {
      console.error(`Status change notification email failed: ${mailError.message}`);
    }

    res.status(200).json({
      success: true,
      message: `Application status updated to ${status}.`,
      data: application
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  applyForScheme,
  getCitizenApplications,
  getApplicationsForManagement,
  updateApplicationStatus
};
