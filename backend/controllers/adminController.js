const User = require('../models/User');
const Department = require('../models/Department');
const Policy = require('../models/Policy');
const Scheme = require('../models/Scheme');
const Application = require('../models/Application');
const AuditLog = require('../models/AuditLog');

// @desc    Get all users (with filtering)
// @route   GET /api/admin/users
// @access  Private (Admin)
const getUsers = async (req, res, next) => {
  try {
    const { role, status } = req.query;
    let filter = {};

    if (role) filter.role = role;
    if (status) filter.status = status;

    const users = await User.find(filter).select('-password').sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: users.length, data: users });
  } catch (error) {
    next(error);
  }
};

// @desc    Change user status (Active/Suspended/Inactive)
// @route   PATCH /api/admin/users/:id/status
// @access  Private (Admin)
const updateUserStatus = async (req, res, next) => {
  const { status } = req.body; // Active, Suspended, Inactive

  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    user.status = status;
    await user.save();

    await AuditLog.create({
      userId: req.user._id,
      user: req.user.name,
      role: req.user.role,
      action: `User Status Updated to ${status}`,
      resource: `User: ${user.name} (${user._id})`,
      ip: req.ip,
      severity: status === 'Suspended' ? 'warning' : 'success'
    });

    res.status(200).json({
      success: true,
      message: `User status changed to ${status} successfully.`,
      data: { id: user._id, name: user.name, status: user.status }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user details
// @route   PUT /api/admin/users/:id
// @access  Private (Admin)
const updateUser = async (req, res, next) => {
  const { name, email, phone, role, department, status, isVerified } = req.body;

  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (name !== undefined) user.name = name;
    if (email !== undefined) user.email = email.toLowerCase();
    if (phone !== undefined) user.phone = phone;
    if (role !== undefined) user.role = role;
    if (status !== undefined) user.status = status;
    if (isVerified !== undefined) user.isVerified = isVerified;

    if (department !== undefined) {
      if (department === "") {
        user.department = undefined;
      } else {
        user.department = department;
      }
    }

    await user.save();

    await AuditLog.create({
      userId: req.user._id,
      user: req.user.name,
      role: req.user.role,
      action: 'Updated User Details',
      resource: `User: ${user.name} (${user._id})`,
      ip: req.ip,
      severity: 'info'
    });

    res.status(200).json({
      success: true,
      message: 'User details updated successfully.',
      data: user
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all departments
// @route   GET /api/admin/departments
// @access  Private (Admin/Government)
const getDepartments = async (req, res, next) => {
  try {
    const departments = await Department.find().sort({ name: 1 });
    res.status(200).json({ success: true, count: departments.length, data: departments });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new department
// @route   POST /api/admin/departments
// @access  Private (Admin)
const createDepartment = async (req, res, next) => {
  const { name, code, ministry, description } = req.body;

  try {
    const existingDept = await Department.findOne({ $or: [{ name }, { code }] });
    if (existingDept) {
      return res.status(400).json({ success: false, message: 'Department name or code already exists.' });
    }

    const dept = new Department({ name, code, ministry, description });
    await dept.save();

    await AuditLog.create({
      userId: req.user._id,
      user: req.user.name,
      role: req.user.role,
      action: 'Created Department',
      resource: `Dept: ${dept.name}`,
      ip: req.ip,
      severity: 'info'
    });

    res.status(201).json({ success: true, message: 'Department created successfully.', data: dept });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a department
// @route   PUT /api/admin/departments/:id
// @access  Private (Admin)
const updateDepartment = async (req, res, next) => {
  try {
    let dept = await Department.findById(req.params.id);
    if (!dept) {
      return res.status(404).json({ success: false, message: 'Department not found.' });
    }

    dept = await Department.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    await AuditLog.create({
      userId: req.user._id,
      user: req.user.name,
      role: req.user.role,
      action: 'Updated Department',
      resource: `Dept: ${dept.name}`,
      ip: req.ip,
      severity: 'info'
    });

    res.status(200).json({ success: true, message: 'Department updated successfully.', data: dept });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a department
// @route   DELETE /api/admin/departments/:id
// @access  Private (Admin)
const deleteDepartment = async (req, res, next) => {
  try {
    const dept = await Department.findById(req.params.id);
    if (!dept) {
      return res.status(404).json({ success: false, message: 'Department not found.' });
    }

    await Department.findByIdAndDelete(req.params.id);

    await AuditLog.create({
      userId: req.user._id,
      user: req.user.name,
      role: req.user.role,
      action: 'Deleted Department',
      resource: `Dept: ${dept.name}`,
      ip: req.ip,
      severity: 'warning'
    });

    res.status(200).json({ success: true, message: 'Department deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get audit logs
// @route   GET /api/admin/audit-logs
// @access  Private (Admin)
const getAuditLogs = async (req, res, next) => {
  try {
    const logs = await AuditLog.find().sort({ timestamp: -1 }).limit(100);
    res.status(200).json({ success: true, count: logs.length, data: logs });
  } catch (error) {
    next(error);
  }
};

const getSystemAnalytics = async (req, res, next) => {
  try {
    const { days } = req.query;
    let policyDateFilter = {};
    let userDateFilter = {};

    if (days && days !== 'all') {
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - parseInt(days));
      policyDateFilter = { createdAt: { $gte: cutoff } };
      userDateFilter = { createdAt: { $gte: cutoff } };
    }

    // 1. Summary Cards statistics using MongoDB aggregation
    const viewsStats = await Policy.aggregate([
      { $match: policyDateFilter },
      { $group: { _id: null, totalViews: { $sum: "$views" } } }
    ]);
    const totalViews = viewsStats.length > 0 ? viewsStats[0].totalViews : 0;
    
    // newRegistrationsCount: registrations in the selected filter window
    const newRegistrationsCount = await User.countDocuments(userDateFilter);

    // Calculate actual resolution time from Feedback database model
    let feedbackDateFilter = {};
    if (days && days !== 'all') {
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - parseInt(days));
      feedbackDateFilter = { createdAt: { $gte: cutoff } };
    }
    const Feedback = require('../models/Feedback');
    const resolvedFeedback = await Feedback.find({
      status: 'Resolved',
      respondedAt: { $exists: true },
      ...feedbackDateFilter
    });
    let avgResolutionTime = 2.4;
    if (resolvedFeedback.length > 0) {
      const totalDiff = resolvedFeedback.reduce((acc, f) => {
        const diffMs = new Date(f.respondedAt) - new Date(f.createdAt);
        const diffDays = diffMs / (1000 * 60 * 60 * 24);
        return acc + diffDays;
      }, 0);
      avgResolutionTime = parseFloat((totalDiff / resolvedFeedback.length).toFixed(1));
    }

    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const today = new Date();
    let viewsTrendsMap = [];

    const parsedDays = parseInt(days) || 30;

    if (parsedDays === 30 || parsedDays === 90) {
      // Daily buckets for last 30 or 90 days
      for (let i = parsedDays - 1; i >= 0; i--) {
        const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
        d.setHours(0, 0, 0, 0);
        viewsTrendsMap.push({
          month: d.toLocaleDateString('en-US', { day: 'numeric', month: 'short' }),
          policyViews: 0,
          schemeViews: 0,
          key: `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`,
          dateObj: d
        });
      }
    } else {
      // Monthly buckets
      const numMonths = parsedDays === 180 ? 6 : 12;
      for (let i = numMonths - 1; i >= 0; i--) {
        const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
        d.setHours(0, 0, 0, 0);
        viewsTrendsMap.push({
          month: `${months[d.getMonth()]} ${String(d.getFullYear()).substring(2)}`,
          policyViews: 0,
          schemeViews: 0,
          key: `${d.getFullYear()}-${d.getMonth()}`,
          dateObj: d
        });
      }
    }

    const allPolicies = await Policy.find({});
    const allSchemes = await Scheme.find({});

    // Distribute Policy views dynamically
    allPolicies.forEach(p => {
      const viewsCount = p.views || 0;
      if (viewsCount === 0) return;
      const createdDate = new Date(p.createdAt || p.date || Date.now());
      createdDate.setHours(0, 0, 0, 0);
      
      let eligibleBuckets;
      if (parsedDays === 30 || parsedDays === 90) {
        eligibleBuckets = viewsTrendsMap.filter(b => b.dateObj >= createdDate);
      } else {
        eligibleBuckets = viewsTrendsMap.filter(b => b.dateObj >= new Date(createdDate.getFullYear(), createdDate.getMonth(), 1));
      }
      
      if (eligibleBuckets.length > 0) {
        const distributedViews = Math.round(viewsCount / eligibleBuckets.length);
        eligibleBuckets.forEach(b => {
          b.policyViews += distributedViews;
        });
      } else {
        const distributedViews = Math.round(viewsCount / viewsTrendsMap.length);
        viewsTrendsMap.forEach(b => {
          b.policyViews += distributedViews;
        });
      }
    });

    // Distribute Scheme views dynamically
    allSchemes.forEach(s => {
      const viewsCount = s.views || 0;
      if (viewsCount === 0) return;
      const createdDate = new Date(s.createdAt || Date.now());
      createdDate.setHours(0, 0, 0, 0);
      
      let eligibleBuckets;
      if (parsedDays === 30 || parsedDays === 90) {
        eligibleBuckets = viewsTrendsMap.filter(b => b.dateObj >= createdDate);
      } else {
        eligibleBuckets = viewsTrendsMap.filter(b => b.dateObj >= new Date(createdDate.getFullYear(), createdDate.getMonth(), 1));
      }
      
      if (eligibleBuckets.length > 0) {
        const distributedViews = Math.round(viewsCount / eligibleBuckets.length);
        eligibleBuckets.forEach(b => {
          b.schemeViews += distributedViews;
        });
      } else {
        const distributedViews = Math.round(viewsCount / viewsTrendsMap.length);
        viewsTrendsMap.forEach(b => {
          b.schemeViews += distributedViews;
        });
      }
    });

    const viewsTrends = viewsTrendsMap.map(({ month, policyViews, schemeViews }) => ({
      month,
      policyViews,
      schemeViews
    }));

    // 3. Aggregate category distribution
    const categoryStats = await Policy.aggregate([
      { $match: policyDateFilter },
      { $group: { _id: "$category", count: { $sum: 1 } } }
    ]);
    const colors = ["#2F6F5E", "#D4A373", "#52B788", "#E07A5F", "#81B29A", "#8D99AE", "#3D405B"];
    const totalPoliciesCount = await Policy.countDocuments(policyDateFilter);
    const categoryDistribution = categoryStats.map((stat, index) => ({
      name: stat._id || 'Uncategorized',
      value: stat.count,
      pct: totalPoliciesCount > 0 ? Math.round((stat.count / totalPoliciesCount) * 100) : 0,
      color: colors[index % colors.length]
    }));

    // 4. Department-wise Performance
    const deptStats = await Policy.aggregate([
      { $match: policyDateFilter },
      { $group: { _id: "$department", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);
    const departmentPerformance = deptStats.map(stat => ({
      dept: stat._id || 'Unknown',
      policies: stat.count
    }));

    // 5. Monthly/weekly Trends
    let monthlyTrendsMap = [];
    const parsedDaysTrends = parseInt(days) || 30;

    if (parsedDaysTrends === 30) {
      // 4 weekly breakdown buckets for Last 30 Days
      for (let i = 3; i >= 0; i--) {
        const start = new Date(today);
        start.setDate(today.getDate() - (i + 1) * 7 + 1);
        start.setHours(0, 0, 0, 0);
        
        const end = new Date(today);
        end.setDate(today.getDate() - i * 7);
        end.setHours(23, 59, 59, 999);
        
        monthlyTrendsMap.push({
          month: `Wk ${4 - i} (${start.toLocaleDateString('en-US', { day: 'numeric', month: 'short' })})`,
          policies: 0,
          schemes: 0,
          type: 'week',
          start,
          end
        });
      }
    } else if (parsedDaysTrends === 90) {
      // Months overlapping with the last 90 days range (3 to 4 months)
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - 90);
      const startMonth = new Date(cutoff.getFullYear(), cutoff.getMonth(), 1);
      const endMonth = new Date(today.getFullYear(), today.getMonth(), 1);
      
      let current = new Date(startMonth);
      while (current <= endMonth) {
        monthlyTrendsMap.push({
          month: `${months[current.getMonth()]} ${String(current.getFullYear()).substring(2)}`,
          policies: 0,
          schemes: 0,
          type: 'month',
          key: `${current.getFullYear()}-${current.getMonth()}`
        });
        current.setMonth(current.getMonth() + 1);
      }
    } else {
      // 6 or 12 months breakdown
      const numMonths = parsedDaysTrends === 180 ? 6 : 12;
      for (let i = numMonths - 1; i >= 0; i--) {
        const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
        monthlyTrendsMap.push({
          month: `${months[d.getMonth()]} ${String(d.getFullYear()).substring(2)}`,
          policies: 0,
          schemes: 0,
          type: 'month',
          key: `${d.getFullYear()}-${d.getMonth()}`
        });
      }
    }

    const publishedPolicies = await Policy.find({ status: 'Published' });
    const publishedSchemes = await Scheme.find({ status: { $in: ['Published', 'Open'] } });

    publishedPolicies.forEach(p => {
      const date = new Date(p.createdAt || p.date || Date.now());
      if (parsedDaysTrends === 30) {
        const bucket = monthlyTrendsMap.find(b => date >= b.start && date <= b.end);
        if (bucket) {
          bucket.policies++;
        }
      } else {
        const key = `${date.getFullYear()}-${date.getMonth()}`;
        const bucket = monthlyTrendsMap.find(b => b.key === key);
        if (bucket) {
          bucket.policies++;
        }
      }
    });

    publishedSchemes.forEach(s => {
      const date = new Date(s.createdAt || Date.now());
      if (parsedDaysTrends === 30) {
        const bucket = monthlyTrendsMap.find(b => date >= b.start && date <= b.end);
        if (bucket) {
          bucket.schemes++;
        }
      } else {
        const key = `${date.getFullYear()}-${date.getMonth()}`;
        const bucket = monthlyTrendsMap.find(b => b.key === key);
        if (bucket) {
          bucket.schemes++;
        }
      }
    });

    const monthlyTrends = monthlyTrendsMap.map(({ month, policies, schemes }) => ({
      month,
      policies,
      schemes
    }));

    // 6. Top States by Users
    const stateMatch = { state: { $exists: true, $ne: null, $ne: "" }, ...userDateFilter };
    const stateStats = await User.aggregate([
      { $match: stateMatch },
      {
        $group: {
          _id: "$state",
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    const totalUsersCount = await User.countDocuments(stateMatch);

    const topStates = stateStats.map(stat => {
      const pct = totalUsersCount > 0 ? Math.round((stat.count / totalUsersCount) * 100) : 0;
      return {
        state: stat._id,
        usersCount: stat.count,
        pct
      };
    });

    res.status(200).json({
      success: true,
      data: {
        summary: {
          views: totalViews,
          registrations: newRegistrationsCount,
          avgResolutionTime: avgResolutionTime
        },
        charts: {
          viewsTrends,
          categoryDistribution,
          departmentPerformance,
          monthlyTrends,
          topStates
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUsers,
  updateUserStatus,
  updateUser,
  getDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
  getAuditLogs,
  getSystemAnalytics
};