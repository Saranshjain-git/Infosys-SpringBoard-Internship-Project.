const Policy = require('../models/Policy');
const SavedPolicy = require('../models/SavedPolicy');
const SearchHistory = require('../models/SearchHistory');
const AuditLog = require('../models/AuditLog');
const Notification = require('../models/Notification');
const User = require('../models/User');
const Scheme = require('../models/Scheme');
const { generatePolicyDetailPDF } = require('../utils/pdfGenerator');
const fs = require('fs');
const path = require('path');

// @desc    Get all published policies
// @route   GET /api/policies
// @access  Public
const getPublishedPolicies = async (req, res, next) => {
  try {
    const { category, state, search, all } = req.query;
    let query = all === 'true' ? {} : { status: 'Published' };

    if (category) query.category = category;
    if (state && state !== 'National') query.state = { $in: ['National', state] };

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } }
      ];
    }

    // Role-based visibility for officers:
    if (all === 'true' && req.user && req.user.role === 'government') {
      query.createdBy = req.user._id;
    }

    const policies = await Policy.find(query).sort({ date: -1 });
    res.status(200).json({ success: true, count: policies.length, data: policies });
  } catch (error) {
    next(error);
  }
};

// @desc    Get policy details by ID
// @route   GET /api/policies/:id
// @access  Public
const getPolicyById = async (req, res, next) => {
  try {
    const policy = await Policy.findById(req.params.id);
    if (!policy) {
      return res.status(404).json({ success: false, message: 'Policy not found.' });
    }

    // Increment views counter
    policy.views += 1;
    await policy.save();

    res.status(200).json({ success: true, data: policy });
  } catch (error) {
    next(error);
  }
};

// @desc    Search policies & log query
// @route   POST /api/policies/search
// @access  Public/Private
const searchPolicies = async (req, res, next) => {
  const { query, category } = req.body;

  try {
    let filter = { status: 'Published' };
    if (category) filter.category = category;

    if (query) {
      filter.$or = [
        { title: { $regex: query, $options: 'i' } },
        { description: { $regex: query, $options: 'i' } },
        { category: { $regex: query, $options: 'i' } }
      ];

      // Log Search query to SearchHistory
      await SearchHistory.create({
        user: req.user ? req.user._id : undefined,
        query,
        category,
        ipAddress: req.ip
      });
    }

    const policies = await Policy.find(filter).sort({ views: -1 });

    res.status(200).json({
      success: true,
      count: policies.length,
      data: policies
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Compare multiple policies
// @route   POST /api/policies/compare
// @access  Public
const comparePolicies = async (req, res, next) => {
  const { ids } = req.body; // Array of Mongoose ObjectIds

  try {
    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ success: false, message: 'Please provide an array of policy IDs to compare.' });
    }

    const policies = await Policy.find({ _id: { $in: ids }, status: 'Published' });
    
    res.status(200).json({
      success: true,
      data: policies
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Check eligibility against rules
// @route   POST /api/policies/check-eligibility
// @access  Public
const checkEligibility = async (req, res, next) => {
  const profile = req.body;
  const Scheme = require('../models/Scheme');

  try {
    // Fetch all published/open schemes
    const schemes = await Scheme.find({ status: { $in: ['Published', 'Open', 'Active'] } }).populate('policy');

    const eligibleSchemes = schemes.filter(scheme => {
      const title = scheme.title.toLowerCase();
      const category = scheme.category.toLowerCase();
      const benefit = scheme.benefit.toLowerCase();
      
      let policyElig = [];
      let policyDesc = "";
      let policyTitle = "";
      let policyState = "National";
      
      if (scheme.policy) {
        policyTitle = scheme.policy.title.toLowerCase();
        policyDesc = scheme.policy.description.toLowerCase();
        policyElig = (scheme.policy.eligibility || []).map(e => e.toLowerCase());
        policyState = scheme.policy.state || "National";
      }
      
      const allText = `${title} ${category} ${benefit} ${policyTitle} ${policyDesc} ${policyElig.join(' ')}`.toLowerCase();

      // 1. State Filter
      const schemeState = scheme.state || policyState || 'National';
      if (schemeState !== 'National' && profile.state) {
        if (schemeState.toLowerCase() !== profile.state.toLowerCase()) {
          return false;
        }
      }

      // 2. Gender Filter
      if (allText.includes('female') || allText.includes('girl child') || allText.includes('girl') || allText.includes('women') || title.includes('sukanya') || title.includes('ujjwala')) {
        if (profile.gender && profile.gender.toLowerCase() !== 'female') {
          return false;
        }
      }

      // 3. Employment / Occupation Filter
      if (allText.includes('farmer') || allText.includes('kisan') || allText.includes('agriculture') || allText.includes('land holding')) {
        if (profile.employment && profile.employment.toLowerCase() !== 'farmer') {
          return false;
        }
      }
      if (allText.includes('student') || allText.includes('scholarship') || allText.includes('apprenticeship') || allText.includes('education')) {
        if (profile.employment && profile.employment.toLowerCase() !== 'student') {
          return false;
        }
      }

      // 4. Income Filter
      let incomeVal = 0;
      if (profile.income) {
        if (profile.income === '0-100000') incomeVal = 100000;
        else if (profile.income === '100000-300000') incomeVal = 300000;
        else if (profile.income === '300000-600000') incomeVal = 600000;
        else if (profile.income === '600000-1200000') incomeVal = 1200000;
        else if (profile.income === '1200000+') incomeVal = 2000000;
      }

      if (allText.includes('bpl') || allText.includes('below poverty line') || allText.includes('ujjwala')) {
        if (incomeVal > 150000) {
          return false;
        }
      }
      if (allText.includes('income up to 18 lakh')) {
        if (incomeVal > 1800000) return false;
      }
      if (allText.includes('income up to 8 lakh') || allText.includes('ews')) {
        if (incomeVal > 800000) return false;
      }

      // 5. Age Filter
      if (profile.age) {
        const age = parseInt(profile.age);
        if (title.includes('sukanya') || allText.includes('girl child under 10')) {
          if (age > 10) return false;
        }
        if (title.includes('scholarship')) {
          if (age > 25) return false;
        }
        if (title.includes('apprenticeship')) {
          if (age < 18 || age > 35) return false;
        }
        if (allText.includes('age 18+')) {
          if (age < 18) return false;
        }
      }

      // 6. Category Filter
      if (allText.includes('sc/st') || allText.includes('scheduled caste') || allText.includes('scheduled tribe')) {
        if (profile.category && profile.category !== 'SC' && profile.category !== 'ST') {
          return false;
        }
      }

      return true;
    });

    // Save profile and eligibility results for authenticated citizen
    if (req.user && req.user.role === 'citizen') {
      const user = await User.findById(req.user._id);
      if (user) {
        if (profile.state) user.state = profile.state;
        if (profile.city) user.city = profile.city;
        if (profile.gender) user.gender = profile.gender;
        if (profile.category) user.category = profile.category;
        if (profile.disability) user.disability = profile.disability;
        if (profile.age) user.age = profile.age;
        if (profile.income) user.income = profile.income;
        if (profile.employment) user.occupation = profile.employment;
        if (profile.land) user.land = profile.land;
        if (profile.education) user.education = profile.education;

        user.hasCheckedEligibility = true;
        user.eligibilityResults = eligibleSchemes.map(s => s._id);

        await user.save();
      }
    }

    res.status(200).json({
      success: true,
      count: eligibleSchemes.length,
      data: eligibleSchemes
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Save/Bookmark policy
// @route   POST /api/policies/:id/save
// @access  Private
const savePolicy = async (req, res, next) => {
  try {
    const policy = await Policy.findById(req.params.id);
    if (!policy) {
      return res.status(404).json({ success: false, message: 'Policy not found.' });
    }

    const saved = await SavedPolicy.findOneAndUpdate(
      { user: req.user._id, policy: policy._id },
      { user: req.user._id, policy: policy._id },
      { upsert: true, new: true }
    );

    res.status(200).json({
      success: true,
      message: 'Policy bookmarked successfully.',
      data: saved
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove Saved/Bookmarked policy
// @route   DELETE /api/policies/:id/unsave
// @access  Private
const unsavePolicy = async (req, res, next) => {
  try {
    const policy = await Policy.findById(req.params.id);
    if (!policy) {
      return res.status(404).json({ success: false, message: 'Policy not found.' });
    }

    await SavedPolicy.findOneAndDelete({ user: req.user._id, policy: policy._id });

    res.status(200).json({
      success: true,
      message: 'Policy removed from bookmarks.'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user bookmarked policies
// @route   GET /api/policies/saved
// @access  Private
const getSavedPolicies = async (req, res, next) => {
  try {
    const saved = await SavedPolicy.find({ user: req.user._id })
      .populate('policy');
      
    res.status(200).json({
      success: true,
      count: saved.length,
      data: saved.map(s => s.policy).filter(p => p !== null)
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new Policy (Government/Admin)
// @route   POST /api/policies/manage
// @access  Private (Government/Admin)
const createPolicy = async (req, res, next) => {
  const { title, description, category, ministry, department, state, eligibility, benefits, applicationProcess, status } = req.body;

  try {
    const policyId = `POL-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;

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

    const policy = new Policy({
      policyId,
      title,
      description,
      category,
      ministry: finalMinistry,
      department: finalDept,
      departmentRef: finalDeptRef,
      state: state || 'National',
      eligibility,
      benefits,
      applicationProcess,
      status: status === 'Draft' ? 'Draft' : (req.user.role === 'government' ? 'Pending' : (status || 'Draft')),
      createdBy: req.user._id
    });

    await policy.save();

    if (policy.status === 'Pending') {
      await Notification.create({
        user: req.user._id,
        type: 'policy',
        title: 'Policy Submitted',
        message: 'Policy created successfully and submitted for Admin review.',
        priority: 'medium'
      });
    } else if (policy.status === 'Draft') {
      await Notification.create({
        user: req.user._id,
        type: 'policy',
        title: 'Draft Saved',
        message: `Your policy "${policy.title}" has been saved as a draft.`,
        priority: 'low'
      });
    }

    await AuditLog.create({
      userId: req.user._id,
      user: req.user.name,
      role: req.user.role,
      action: policy.status === 'Pending' ? 'Submitted Policy' : 'Created Policy',
      resource: `Policy ID: ${policy.policyId}`,
      ip: req.ip,
      severity: 'info'
    });

    res.status(201).json({
      success: true,
      message: 'Policy created successfully.',
      data: policy
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a Policy (Government/Admin)
// @route   PUT /api/policies/manage/:id
// @access  Private (Government/Admin)
const updatePolicy = async (req, res, next) => {
  try {
    let policy = await Policy.findById(req.params.id);
    if (!policy) {
      return res.status(404).json({ success: false, message: 'Policy not found.' });
    }

    // Authorization & department enforcement
    let updateData = { ...req.body };
    if (req.user.role === 'government') {
      if (policy.createdBy.toString() !== req.user._id.toString()) {
        return res.status(403).json({ success: false, message: 'Not authorized to edit this policy.' });
      }
      const populatedUser = await User.findById(req.user._id).populate('department');
      if (populatedUser && populatedUser.department) {
        updateData.department = populatedUser.department.name;
        updateData.departmentRef = populatedUser.department._id;
        updateData.ministry = populatedUser.department.ministry || updateData.ministry;
      }
    }

    // Save previous version first
    const PolicyVersion = require('../models/PolicyVersion');
    const versionCount = await PolicyVersion.countDocuments({ policy: policy._id });
    await PolicyVersion.create({
      policy: policy._id,
      version: versionCount + 1,
      title: policy.title,
      description: policy.description,
      category: policy.category,
      ministry: policy.ministry,
      department: policy.department,
      state: policy.state,
      eligibility: policy.eligibility,
      benefits: policy.benefits,
      applicationProcess: policy.applicationProcess,
      status: policy.status,
      updatedBy: req.user._id
    });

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

      policy = await Policy.findByIdAndUpdate(
        req.params.id,
        {
          $set: updateData,
          $push: { reviewHistory: historyEntry }
        },
        { new: true, runValidators: true }
      );
    } else {
      policy = await Policy.findByIdAndUpdate(req.params.id, updateData, {
        new: true,
        runValidators: true
      });
      await Notification.create({
        user: req.user._id,
        type: 'policy',
        title: 'Policy Updated',
        message: `Policy "${policy.title}" has been updated successfully.`,
        priority: 'low'
      });
    }

    await AuditLog.create({
      userId: req.user._id,
      user: req.user.name,
      role: req.user.role,
      action: req.body.status === 'Pending' ? 'Submitted Policy' : 'Updated Policy',
      resource: `Policy ID: ${policy.policyId}`,
      ip: req.ip,
      severity: 'info'
    });

    if (req.body.status) {
      if (req.body.status === 'Published') {
        if (policy.createdBy) {
          const creatorUser = await User.findById(policy.createdBy);
          await AuditLog.create({
            userId: policy.createdBy,
            user: creatorUser ? creatorUser.name : 'Officer',
            role: 'government',
            action: 'Policy Approved',
            resource: `Policy ID: ${policy.policyId}`,
            ip: req.ip,
            severity: 'success'
          });
          await Notification.create({
            user: policy.createdBy,
            type: 'policy',
            title: 'Policy Approved',
            message: `Your policy "${policy.title}" has been approved.`,
            priority: 'high'
          });
        }
        const users = await User.find({});
        for (const u of users) {
          if (policy.createdBy && u._id.toString() === policy.createdBy.toString()) {
            continue;
          }
          await Notification.create({
            user: u._id,
            type: 'policy',
            title: 'New Policy Available',
            message: `A new policy "${policy.title}" is now available.`,
            priority: 'medium'
          });
        }
      } else if (req.body.status === 'Rejected') {
        if (policy.createdBy) {
          const creatorUser = await User.findById(policy.createdBy);
          await AuditLog.create({
            userId: policy.createdBy,
            user: creatorUser ? creatorUser.name : 'Officer',
            role: 'government',
            action: 'Policy Rejected',
            resource: `Policy ID: ${policy.policyId}`,
            ip: req.ip,
            severity: 'warning'
          });
          await Notification.create({
            user: policy.createdBy,
            type: 'policy',
            title: 'Policy Rejected',
            message: `Your policy "${policy.title}" has been rejected. Revision requested; please update and resubmit.`,
            priority: 'high'
          });
        }
      } else if (req.body.status === 'Pending') {
        await Notification.create({
          user: req.user._id,
          type: 'policy',
          title: 'Policy Submitted',
          message: 'Policy created successfully and submitted for Admin review.',
          priority: 'medium'
        });
      } else if (req.body.status === 'Draft') {
        await Notification.create({
          user: req.user._id,
          type: 'policy',
          title: 'Draft Saved',
          message: `Your policy "${policy.title}" has been saved as a draft.`,
          priority: 'low'
        });
      }
    }

    res.status(200).json({
      success: true,
      message: 'Policy updated successfully.',
      data: policy
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a Policy (Government/Admin)
// @route   DELETE /api/policies/manage/:id
// @access  Private (Government/Admin)
const deletePolicy = async (req, res, next) => {
  try {
    const policy = await Policy.findById(req.params.id);
    if (!policy) {
      return res.status(404).json({ success: false, message: 'Policy not found.' });
    }

    if (req.user.role === 'government' && policy.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this policy.' });
    }

    await Policy.findByIdAndDelete(req.params.id);

    await AuditLog.create({
      userId: req.user._id,
      user: req.user.name,
      role: req.user.role,
      action: 'Deleted Policy',
      resource: `Policy ID: ${policy.policyId}`,
      ip: req.ip,
      severity: 'warning'
    });

    res.status(200).json({
      success: true,
      message: 'Policy deleted successfully.'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Publish a Draft Policy
// @route   PATCH /api/policies/manage/:id/publish
// @access  Private (Government/Admin)
const publishPolicy = async (req, res, next) => {
  try {
    const policy = await Policy.findById(req.params.id);
    if (!policy) {
      return res.status(404).json({ success: false, message: 'Policy not found.' });
    }

    policy.status = 'Published';
    policy.date = Date.now();
    await policy.save();

    if (policy.createdBy) {
      await Notification.create({
        user: policy.createdBy,
        type: 'policy',
        title: 'Policy Approved',
        message: `Your policy "${policy.title}" has been approved.`,
        priority: 'high'
      });
    }

    const users = await User.find({});
    for (const u of users) {
      await Notification.create({
        user: u._id,
        type: 'policy',
        title: 'New Policy Available',
        message: `A new policy "${policy.title}" is now available.`,
        priority: 'medium'
      });
    }

    await AuditLog.create({
      userId: req.user._id,
      user: req.user.name,
      role: req.user.role,
      action: 'Published Policy',
      resource: `Policy ID: ${policy.policyId}`,
      ip: req.ip,
      severity: 'success'
    });

    res.status(200).json({
      success: true,
      message: 'Policy published successfully.',
      data: policy
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Download policy details as PDF
// @route   GET /api/policies/:id/pdf
// @access  Private (Authenticated Users)
const downloadPolicyPDF = async (req, res, next) => {
  try {
    const policy = await Policy.findById(req.params.id);
    if (!policy) {
      return res.status(404).json({ success: false, message: 'Policy not found.' });
    }

    const tempDir = path.join(__dirname, '../uploads/reports');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }

    const filename = `policy-${policy.policyId || policy._id}-${Date.now()}.pdf`;
    const outputPath = path.join(tempDir, filename);

    await generatePolicyDetailPDF(policy, outputPath);

    // Create system notification for report download
    await Notification.create({
      user: req.user._id,
      type: 'system',
      title: 'Report Downloaded',
      message: `Policy detail PDF for "${policy.title}" has been generated and downloaded.`,
      priority: 'low'
    });

    // Create Audit Log
    await AuditLog.create({
      userId: req.user._id,
      user: req.user.name,
      role: req.user.role,
      action: 'Downloaded Policy PDF',
      resource: `Policy ID: ${policy.policyId || policy._id}`,
      ip: req.ip,
      severity: 'info'
    });

    res.download(outputPath, filename, (err) => {
      if (err) {
        console.error('Error serving file:', err);
      }
      // Delete temporary file after sending
      try {
        if (fs.existsSync(outputPath)) {
          fs.unlinkSync(outputPath);
        }
      } catch (unlinkErr) {
        console.error('Error deleting temp PDF file:', unlinkErr);
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get policy versions
// @route   GET /api/policies/manage/:id/versions
// @access  Private (Government/Admin)
const getPolicyVersions = async (req, res, next) => {
  try {
    const PolicyVersion = require('../models/PolicyVersion');
    const versions = await PolicyVersion.find({ policy: req.params.id })
      .populate('updatedBy', 'name email')
      .sort({ version: -1 });
    res.status(200).json({ success: true, count: versions.length, data: versions });
  } catch (error) {
    next(error);
  }
};

// @desc    Restore a policy version
// @route   POST /api/policies/manage/:id/versions/:versionId/restore
// @access  Private (Government/Admin)
const restorePolicyVersion = async (req, res, next) => {
  try {
    const policy = await Policy.findById(req.params.id);
    if (!policy) {
      return res.status(404).json({ success: false, message: 'Policy not found.' });
    }

    if (req.user.role === 'government' && policy.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to restore this policy.' });
    }

    const PolicyVersion = require('../models/PolicyVersion');
    const versionToRestore = await PolicyVersion.findById(req.params.versionId);
    if (!versionToRestore) {
      return res.status(404).json({ success: false, message: 'Version not found.' });
    }

    // Save current state as version before restoring
    const versionCount = await PolicyVersion.countDocuments({ policy: policy._id });
    await PolicyVersion.create({
      policy: policy._id,
      version: versionCount + 1,
      title: policy.title,
      description: policy.description,
      category: policy.category,
      ministry: policy.ministry,
      department: policy.department,
      state: policy.state,
      eligibility: policy.eligibility,
      benefits: policy.benefits,
      applicationProcess: policy.applicationProcess,
      status: policy.status,
      updatedBy: req.user._id
    });

    // Apply the restored fields
    policy.title = versionToRestore.title;
    policy.description = versionToRestore.description;
    policy.category = versionToRestore.category;
    policy.ministry = versionToRestore.ministry;
    policy.department = versionToRestore.department;
    policy.state = versionToRestore.state;
    policy.eligibility = versionToRestore.eligibility;
    policy.benefits = versionToRestore.benefits;
    policy.applicationProcess = versionToRestore.applicationProcess;
    policy.status = 'Draft'; // Reset status to Draft so it can be edited/reviewed
    await policy.save();

    await AuditLog.create({
      userId: req.user._id,
      user: req.user.name,
      role: req.user.role,
      action: 'Restored Policy Version',
      resource: `Policy ID: ${policy.policyId} (Restored to v${versionToRestore.version})`,
      ip: req.ip,
      severity: 'info'
    });

    res.status(200).json({
      success: true,
      message: `Policy restored to version ${versionToRestore.version} successfully.`,
      data: policy
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user search history count
// @route   GET /api/policies/search-history/count
// @access  Private
const getSearchHistoryCount = async (req, res, next) => {
  try {
    const count = await SearchHistory.countDocuments({ user: req.user._id });
    res.status(200).json({
      success: true,
      count
    });
  } catch (error) {
    next(error);
  }
};

const getPublicStats = async (req, res, next) => {
  try {
    const activePoliciesCount = await Policy.countDocuments({ status: 'Published' });
    const schemesCount = await Scheme.countDocuments({ status: { $in: ['Published', 'Open'] } });
    const ministries = await Policy.distinct('ministry', { status: 'Published' });
    const ministriesCount = ministries.length;
    const citizensCount = await User.countDocuments({ role: 'citizen' });

    res.status(200).json({
      success: true,
      data: {
        activePolicies: activePoliciesCount,
        governmentSchemes: schemesCount,
        ministriesCovered: ministriesCount,
        citizensServed: citizensCount
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPublishedPolicies,
  getPolicyById,
  searchPolicies,
  comparePolicies,
  checkEligibility,
  savePolicy,
  unsavePolicy,
  getSavedPolicies,
  getSearchHistoryCount,
  getPublicStats,
  createPolicy,
  updatePolicy,
  deletePolicy,
  publishPolicy,
  downloadPolicyPDF,
  getPolicyVersions,
  restorePolicyVersion
};
