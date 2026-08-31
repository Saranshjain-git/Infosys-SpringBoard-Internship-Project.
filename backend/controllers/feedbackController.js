const Feedback = require('../models/Feedback');
const AuditLog = require('../models/AuditLog');
const Notification = require('../models/Notification');
const { sendMail } = require('../config/mail');

// @desc    Submit feedback/issue
// @route   POST /api/feedback
// @access  Public/Private
const submitFeedback = async (req, res, next) => {
  const { type, title, message, name, email, rating, priority, issueType } = req.body;

  try {
    const feedback = new Feedback({
      user: req.user ? req.user._id : undefined,
      name: req.user ? req.user.name : name,
      email: req.user ? req.user.email : email,
      type,
      title,
      message,
      rating,
      priority: priority || 'medium',
      issueType,
      status: 'Open'
    });

    await feedback.save();

    if (type === 'contact') {
      const supportEmail = process.env.SMTP_USER || 'nani766004@gmail.com';
      const subject = `PolicyGPT Support: ${title}`;
      const html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid rgba(47,111,94,0.15); border-radius: 10px;">
          <div style="text-align: center; margin-bottom: 20px;">
            <h2 style="color: #2F6F5E; margin: 0;">PolicyGPT Support</h2>
            <span style="font-size: 10px; color: #6B8C82; font-weight: bold; letter-spacing: 1px; text-transform: uppercase;">Contact Inquiry</span>
          </div>
          <p><strong>Name:</strong> ${name || 'N/A'}</p>
          <p><strong>Email:</strong> ${email || 'N/A'}</p>
          <p><strong>Subject:</strong> ${title || 'General Inquiry'}</p>
          <p><strong>Message:</strong></p>
          <p style="background-color: #F4F7F5; padding: 15px; border-radius: 8px; line-height: 1.6; border: 1px solid rgba(47,111,94,0.08);">${message}</p>
          <hr style="border: 0; border-top: 1px solid rgba(47,111,94,0.1); margin: 20px 0;" />
          <p style="font-size: 12px; color: #A0B4AE; text-align: center;">PolicyGPT Support Desk</p>
        </div>
      `;
      try {
        await sendMail({ email: supportEmail, subject, html });
      } catch (err) {
        console.error("Failed to send contact message email", err);
      }
    }

    if (type === 'feedback') {
      const supportEmail = process.env.SMTP_USER || 'nani766004@gmail.com';
      const subject = `PolicyGPT Feedback: ${title || feedbackType || 'General Feedback'}`;
      const starDisplay = rating ? '⭐'.repeat(Number(rating)) + ` (${rating}/5)` : 'No rating given';
      const html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid rgba(47,111,94,0.15); border-radius: 10px;">
          <div style="text-align: center; margin-bottom: 20px;">
            <h2 style="color: #2F6F5E; margin: 0;">PolicyGPT Feedback</h2>
            <span style="font-size: 10px; color: #6B8C82; font-weight: bold; letter-spacing: 1px; text-transform: uppercase;">User Feedback Submission</span>
          </div>
          <p><strong>From:</strong> ${feedback.name || 'Citizen User'}</p>
          <p><strong>Email:</strong> ${feedback.email || 'N/A'}</p>
          <p><strong>Feedback Type:</strong> ${title || 'General Feedback'}</p>
          <p><strong>Rating:</strong> ${starDisplay}</p>
          <p><strong>Feedback Message:</strong></p>
          <p style="background-color: #F4F7F5; padding: 15px; border-radius: 8px; line-height: 1.6; border: 1px solid rgba(47,111,94,0.08);">${message}</p>
          <hr style="border: 0; border-top: 1px solid rgba(47,111,94,0.1); margin: 20px 0;" />
          <p style="font-size: 12px; color: #A0B4AE; text-align: center;">PolicyGPT Feedback System</p>
        </div>
      `;
      try {
        await sendMail({ email: supportEmail, subject, html });
      } catch (err) {
        console.error("Failed to send feedback email", err);
      }
    }

    if (type === 'issue') {
      const supportEmail = process.env.SMTP_USER || 'nani766004@gmail.com';
      const subject = `PolicyGPT Issue Report: ${title}`;
      const priorityBadge = { low: '🟢 Low', medium: '🟡 Medium', high: '🔴 High', critical: '🚨 Critical' }[priority || 'medium'] || priority;
      const html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid rgba(47,111,94,0.15); border-radius: 10px;">
          <div style="text-align: center; margin-bottom: 20px;">
            <h2 style="color: #C0392B; margin: 0;">PolicyGPT Issue Report</h2>
            <span style="font-size: 10px; color: #6B8C82; font-weight: bold; letter-spacing: 1px; text-transform: uppercase;">New Issue Submitted</span>
          </div>
          <p><strong>Reported By:</strong> ${feedback.name || 'Citizen User'}</p>
          <p><strong>Email:</strong> ${feedback.email || 'N/A'}</p>
          <p><strong>Issue Type:</strong> ${issueType || 'N/A'}</p>
          <p><strong>Issue Title:</strong> ${title}</p>
          <p><strong>Priority:</strong> ${priorityBadge}</p>
          <p><strong>Description:</strong></p>
          <p style="background-color: #FFF5F5; padding: 15px; border-radius: 8px; line-height: 1.6; border: 1px solid rgba(192,57,43,0.1);">${message}</p>
          <hr style="border: 0; border-top: 1px solid rgba(47,111,94,0.1); margin: 20px 0;" />
          <p style="font-size: 12px; color: #A0B4AE; text-align: center;">PolicyGPT Issue Tracker</p>
        </div>
      `;
      try {
        await sendMail({ email: supportEmail, subject, html });
      } catch (err) {
        console.error("Failed to send issue report email", err);
      }
    }

    if (req.user) {
      if (type === 'issue') {
        await Notification.create({
          user: req.user._id,
          type: 'system',
          title: 'Issue Submitted',
          message: `Your issue report "${title}" has been submitted and is status Open.`,
          priority: priority || 'medium'
        });
      } else if (type === 'feedback') {
        await Notification.create({
          user: req.user._id,
          type: 'system',
          title: 'Feedback Submitted',
          message: `Thank you! Your feedback "${title}" has been submitted successfully.`,
          priority: 'low'
        });
      }
    }

    res.status(201).json({
      success: true,
      message: 'Your inquiry has been submitted successfully. A helpdesk officer will respond shortly.',
      data: feedback
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all feedback tickets (Admin/Government)
// @route   GET /api/feedback/manage
// @access  Private (Admin/Government)
const getFeedbackTickets = async (req, res, next) => {
  try {
    const tickets = await Feedback.find()
      .populate('user', 'name email role')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: tickets.length,
      data: tickets
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Respond to feedback ticket (Admin/Government)
// @route   PATCH /api/feedback/manage/:id
// @access  Private (Admin/Government)
const respondToTicket = async (req, res, next) => {
  const { response, status } = req.body; // In Progress, Resolved

  try {
    const ticket = await Feedback.findById(req.params.id);
    if (!ticket) {
      return res.status(404).json({ success: false, message: 'Ticket not found.' });
    }

    ticket.response = response;
    ticket.status = status || 'Resolved';
    ticket.respondedBy = req.user._id;
    ticket.respondedAt = Date.now();

    await ticket.save();

    await AuditLog.create({
      userId: req.user._id,
      user: req.user.name,
      role: req.user.role,
      action: `Resolved Feedback Ticket`,
      resource: `Ticket ID: ${ticket.ticketId}`,
      ip: req.ip,
      severity: 'success'
    });

    res.status(200).json({
      success: true,
      message: 'Ticket response saved and status updated.',
      data: ticket
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get pre-defined FAQs
// @route   GET /api/feedback/faqs
// @access  Public
const getFAQs = async (req, res, next) => {
  const faqs = [
    {
      question: "What is PolicyGPT AI?",
      answer: "PolicyGPT AI is a unified intelligence portal enabling citizens to find and apply for relevant government schemes, and empowering government officials with analytics and policy deployment tools."
    },
    {
      question: "How is eligibility determined?",
      answer: "Eligibility is computed dynamically using demographic filters (Age, State, Category, Income) matched against structured criteria coded into each Policy model."
    },
    {
      question: "How do I verify my account?",
      answer: "During registration, a One-Time Password (OTP) is sent to your registered email. Enter this code to verify and activate your profile."
    },
    {
      question: "Is there a file limit for scheme uploads?",
      answer: "Yes, you can upload documents (PDF, Word, or Image formats) up to a limit of 10MB per file."
    },
    {
      question: "How can I track my application status?",
      answer: "Log into your Citizen Dashboard and navigate to the 'My Schemes' or 'Track Applications' tab to view real-time status transitions."
    }
  ];

  res.status(200).json({
    success: true,
    data: faqs
  });
};

module.exports = {
  submitFeedback,
  getFeedbackTickets,
  respondToTicket,
  getFAQs
};