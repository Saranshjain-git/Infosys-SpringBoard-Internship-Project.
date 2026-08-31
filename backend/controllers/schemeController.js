const Scheme = require('../models/Scheme');
const AuditLog = require('../models/AuditLog');
const Notification = require('../models/Notification');
const User = require('../models/User');
const SavedScheme = require('../models/SavedScheme');

// @desc    Get all schemes
// @route   GET /api/schemes
// @access  Public
const getPublishedSchemes = async (req, res, next) => {
  try {
    const { category, status } = req.query;
    let query = {};

    if (category) query.category = category;

    if (req.user && req.user.role === 'government') {
      query.createdBy = req.user._id;
    } else {
      if (!req.user || req.user.role === 'citizen') {
        query.status = { $in: ['Published', 'Open', 'Active'] };
      } else if (status) {
        query.status = status;
      }
    }

    const schemes = await Scheme.find(query).populate('policy').sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: schemes.length, data: schemes });
  } catch (error) {
    next(error);
  }
};

const getSchemeById = async (req, res, next) => {
  try {
    const scheme = await Scheme.findById(req.params.id).populate('policy');
    if (!scheme) {
      return res.status(404).json({ success: false, message: 'Scheme not found.' });
    }

    if (!req.user || req.user.role === 'citizen') {
      if (!scheme.status || !['Published', 'Open', 'Active'].includes(scheme.status)) {
        return res.status(404).json({ success: false, message: 'Scheme not found.' });
      }
    }
    
    // Increment views counter
    scheme.views = (scheme.views || 0) + 1;
    await scheme.save();

    res.status(200).json({ success: true, data: scheme });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new Scheme (Government/Admin)
// @route   POST /api/schemes/manage
// @access  Private (Government/Admin)
const createScheme = async (req, res, next) => {
  const { title, policy, ministry, department, category, status, deadline, benefit } = req.body;

  try {
    const schemeId = `SCH-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;

    let finalDept = department;
    let finalDeptRef = undefined;
    let finalMinistry = ministry;
    
    if (req.user.role === 'government') {
      const populatedUser = await User.findById(req.user._id).populate('department');
      if (populatedUser && populatedUser.department) {
        finalDept = populatedUser.department.name;
        finalDeptRef = populatedUser.department._id;
        finalMinistry = populatedUser.department.ministry || ministry;
      }
    }

    const scheme = new Scheme({
      schemeId,
      title,
      policy,
      ministry: finalMinistry,
      department: finalDept,
      departmentRef: finalDeptRef,
      category,
      status: status || 'Draft',
      deadline,
      benefit,
      createdBy: req.user._id
    });

    await scheme.save();

    if (scheme.status === 'Pending') {
      await Notification.create({
        user: req.user._id,
        type: 'scheme',
        title: 'Scheme Submitted',
        message: 'Scheme created successfully and submitted for Admin review.',
        priority: 'medium'
      });
    } else if (scheme.status === 'Draft') {
      await Notification.create({
        user: req.user._id,
        type: 'scheme',
        title: 'Draft Saved',
        message: `Your scheme "${scheme.title}" has been saved as a draft.`,
        priority: 'low'
      });
    }

    await AuditLog.create({
      userId: req.user._id,
      user: req.user.name,
      role: req.user.role,
      action: scheme.status === 'Pending' ? 'Submitted Scheme' : 'Created Scheme',
      resource: `Scheme ID: ${scheme.schemeId}`,
      ip: req.ip,
      severity: 'info'
    });

    res.status(201).json({
      success: true,
      message: 'Scheme created successfully.',
      data: scheme
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a Scheme (Government/Admin)
// @route   PUT /api/schemes/manage/:id
// @access  Private (Government/Admin)
const updateScheme = async (req, res, next) => {
  try {
    let scheme = await Scheme.findById(req.params.id);
    if (!scheme) {
      return res.status(404).json({ success: false, message: 'Scheme not found.' });
    }

    // Authorization & department enforcement
    let updateData = { ...req.body };
    if (req.user.role === 'government') {
      if (scheme.createdBy.toString() !== req.user._id.toString()) {
        return res.status(403).json({ success: false, message: 'Not authorized to edit this scheme.' });
      }
      const populatedUser = await User.findById(req.user._id).populate('department');
      if (populatedUser && populatedUser.department) {
        updateData.department = populatedUser.department.name;
        updateData.departmentRef = populatedUser.department._id;
        updateData.ministry = populatedUser.department.ministry || updateData.ministry;
      }
    }

    if (req.body.status === 'Pending') {
      updateData.reviewComments = '';
    }

    if (req.body.status) {
      const historyEntry = {
        status: req.body.status,
        comments: req.body.reviewComments || '',
        updatedBy: req.user._id,
        updatedAt: new Date()
      };

      scheme = await Scheme.findByIdAndUpdate(
        req.params.id,
        {
          $set: updateData,
          $push: { reviewHistory: historyEntry }
        },
        { new: true, runValidators: true }
      );
    } else {
      scheme = await Scheme.findByIdAndUpdate(req.params.id, updateData, {
        new: true,
        runValidators: true
      });
      await Notification.create({
        user: req.user._id,
        type: 'scheme',
        title: 'Scheme Updated',
        message: `Scheme "${scheme.title}" has been updated successfully.`,
        priority: 'low'
      });
    }

    await AuditLog.create({
      userId: req.user._id,
      user: req.user.name,
      role: req.user.role,
      action: req.body.status === 'Pending' ? 'Submitted Scheme' : 'Updated Scheme',
      resource: `Scheme ID: ${scheme.schemeId}`,
      ip: req.ip,
      severity: 'info'
    });

    if (req.body.status) {
      if (req.body.status === 'Published' || req.body.status === 'Open') {
        if (scheme.createdBy) {
          const creatorUser = await User.findById(scheme.createdBy);
          await AuditLog.create({
            userId: scheme.createdBy,
            user: creatorUser ? creatorUser.name : 'Officer',
            role: 'government',
            action: 'Scheme Approved',
            resource: `Scheme ID: ${scheme.schemeId}`,
            ip: req.ip,
            severity: 'success'
          });
          await Notification.create({
            user: scheme.createdBy,
            type: 'scheme',
            title: 'Scheme Approved',
            message: `Your scheme "${scheme.title}" has been approved.`,
            priority: 'high'
          });
        }
        const users = await User.find({});
        for (const u of users) {
          if (scheme.createdBy && u._id.toString() === scheme.createdBy.toString()) {
            continue;
          }
          await Notification.create({
            user: u._id,
            type: 'scheme',
            title: 'New Scheme Available',
            message: `A new scheme "${scheme.title}" is now available.`,
            priority: 'medium'
          });
        }
      } else if (req.body.status === 'Rejected') {
        if (scheme.createdBy) {
          const creatorUser = await User.findById(scheme.createdBy);
          await AuditLog.create({
            userId: scheme.createdBy,
            user: creatorUser ? creatorUser.name : 'Officer',
            role: 'government',
            action: 'Scheme Rejected',
            resource: `Scheme ID: ${scheme.schemeId}`,
            ip: req.ip,
            severity: 'warning'
          });
          await Notification.create({
            user: scheme.createdBy,
            type: 'scheme',
            title: 'Scheme Rejected',
            message: `Your scheme "${scheme.title}" has been rejected. Revision requested; please update and resubmit.`,
            priority: 'high'
          });
        }
      } else if (req.body.status === 'Pending') {
        await Notification.create({
          user: req.user._id,
          type: 'scheme',
          title: 'Scheme Submitted',
          message: 'Scheme created successfully and submitted for Admin review.',
          priority: 'medium'
        });
      } else if (req.body.status === 'Draft') {
        await Notification.create({
          user: req.user._id,
          type: 'scheme',
          title: 'Draft Saved',
          message: `Your scheme "${scheme.title}" has been saved as a draft.`,
          priority: 'low'
        });
      }
    }

    res.status(200).json({
      success: true,
      message: 'Scheme updated successfully.',
      data: scheme
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a Scheme (Government/Admin)
// @route   DELETE /api/schemes/manage/:id
// @access  Private (Government/Admin)
const deleteScheme = async (req, res, next) => {
  try {
    const scheme = await Scheme.findById(req.params.id);
    if (!scheme) {
      return res.status(404).json({ success: false, message: 'Scheme not found.' });
    }

    if (req.user.role === 'government' && scheme.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this scheme.' });
    }

    await Scheme.findByIdAndDelete(req.params.id);

    await AuditLog.create({
      userId: req.user._id,
      user: req.user.name,
      role: req.user.role,
      action: 'Deleted Scheme',
      resource: `Scheme ID: ${scheme.schemeId}`,
      ip: req.ip,
      severity: 'warning'
    });

    res.status(200).json({
      success: true,
      message: 'Scheme deleted successfully.'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Save/Bookmark scheme
// @route   POST /api/schemes/:id/save
// @access  Private
const saveScheme = async (req, res, next) => {
  try {
    const scheme = await Scheme.findById(req.params.id);
    if (!scheme) {
      return res.status(404).json({ success: false, message: 'Scheme not found.' });
    }

    const saved = await SavedScheme.findOneAndUpdate(
      { user: req.user._id, scheme: scheme._id },
      { user: req.user._id, scheme: scheme._id },
      { upsert: true, new: true }
    );

    res.status(200).json({
      success: true,
      message: 'Scheme bookmarked successfully.',
      data: saved
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove Saved/Bookmarked scheme
// @route   DELETE /api/schemes/:id/unsave
// @access  Private
const unsaveScheme = async (req, res, next) => {
  try {
    const scheme = await Scheme.findById(req.params.id);
    if (!scheme) {
      return res.status(404).json({ success: false, message: 'Scheme not found.' });
    }

    await SavedScheme.findOneAndDelete({ user: req.user._id, scheme: scheme._id });

    res.status(200).json({
      success: true,
      message: 'Scheme removed from bookmarks.'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user bookmarked schemes
// @route   GET /api/schemes/saved
// @access  Private
const getSavedSchemes = async (req, res, next) => {
  try {
    const saved = await SavedScheme.find({ user: req.user._id })
      .populate({
        path: 'scheme',
        match: { status: { $in: ['Published', 'Open', 'Active'] } }
      });
      
    const activeSaved = saved.map(s => s.scheme).filter(s => s !== null && s !== undefined);
      
    res.status(200).json({
      success: true,
      count: activeSaved.length,
      data: activeSaved
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPublishedSchemes,
  getSchemeById,
  createScheme,
  updateScheme,
  deleteScheme,
  saveScheme,
  unsaveScheme,
  getSavedSchemes
};
