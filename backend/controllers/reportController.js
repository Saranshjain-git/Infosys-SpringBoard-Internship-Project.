const Policy = require('../models/Policy');
const Scheme = require('../models/Scheme');
const Application = require('../models/Application');
const SearchHistory = require('../models/SearchHistory');
const Report = require('../models/Report');
const AuditLog = require('../models/AuditLog');
const Notification = require('../models/Notification');
const { generateGenericReportPDF } = require('../utils/pdfGenerator');
const { generateGenericReportExcel } = require('../utils/excelGenerator');
const path = require('path');
const fs = require('fs');

// Ensure reports directory exists inside uploads
const reportsDir = path.join(__dirname, '../uploads/reports');
if (!fs.existsSync(reportsDir)) {
  fs.mkdirSync(reportsDir, { recursive: true });
}

const getDateRangeFilter = (dateRangeStr) => {
  const now = new Date();
  let startDate = new Date();

  switch (dateRangeStr) {
    case 'Last 7 Days':
      startDate.setDate(now.getDate() - 7);
      break;
    case 'Last 30 Days':
      startDate.setDate(now.getDate() - 30);
      break;
    case 'Last 3 Months':
      startDate.setMonth(now.getMonth() - 3);
      break;
    case 'Last 6 Months':
      startDate.setMonth(now.getMonth() - 6);
      break;
    case 'Last 1 Year':
      startDate.setFullYear(now.getFullYear() - 1);
      break;
    case 'Current Financial Year (2025–26)':
      // Standard financial year starts April 1st, 2025
      startDate = new Date('2025-04-01T00:00:00.000Z');
      break;
    case 'Previous Financial Year (2024–25)':
      return {
        $gte: new Date('2024-04-01T00:00:00.000Z'),
        $lte: new Date('2025-03-31T23:59:59.999Z')
      };
    default:
      // Default to last 30 days
      startDate.setDate(now.getDate() - 30);
  }

  return { $gte: startDate };
};

const prepareReportData = async (reportType, dateRange, ministry, user, extraFilters = {}) => {
  let title = 'PolicyGPT Report';
  let headers = [];
  let rows = [];

  // 1. Build Query filters
  let query = {};
  if (dateRange && dateRange !== 'All Time') {
    query.createdAt = getDateRangeFilter(dateRange);
  }
  if (extraFilters.status && extraFilters.status !== 'All') {
    query.status = extraFilters.status;
  }

  // 2. Fetch based on reportType or custom filters
  if (reportType === 'policy-summary' || extraFilters.type === 'policies') {
    title = 'Policy Summary Report';
    let policyFilter = { ...query };
    if (ministry && ministry !== 'All Ministries') {
      policyFilter.ministry = ministry;
    }
    if (user && user.role === 'government') {
      policyFilter.createdBy = user._id;
    }
    if (extraFilters.policy && extraFilters.policy !== 'All') {
      policyFilter._id = extraFilters.policy;
    }
    const policies = await Policy.find(policyFilter).sort({ createdAt: -1 });
    headers = ['Policy ID', 'Title', 'Ministry', 'Department', 'Category', 'Status', 'Created Date'];
    rows = policies.map(p => [
      p.policyId || 'N/A',
      p.title || 'N/A',
      p.ministry || 'N/A',
      p.department || 'N/A',
      p.category || 'N/A',
      p.status || 'N/A',
      p.createdAt ? new Date(p.createdAt).toLocaleDateString() : 'N/A'
    ]);
  } else if (reportType === 'scheme-performance' || extraFilters.type === 'schemes') {
    title = 'Scheme Performance Report';
    let schemeFilter = { ...query };
    if (ministry && ministry !== 'All Ministries') {
      schemeFilter.ministry = ministry;
    }
    if (user && user.role === 'government') {
      schemeFilter.createdBy = user._id;
    }
    if (extraFilters.scheme && extraFilters.scheme !== 'All') {
      schemeFilter._id = extraFilters.scheme;
    }
    if (extraFilters.policy && extraFilters.policy !== 'All') {
      schemeFilter.policy = extraFilters.policy;
    }
    const schemes = await Scheme.find(schemeFilter).populate('policy').sort({ createdAt: -1 });
    headers = ['Scheme ID', 'Title', 'Ministry', 'Department', 'Category', 'Status', 'Benefit Details', 'Deadline'];
    rows = schemes.map(s => [
      s.schemeId || 'N/A',
      s.title || 'N/A',
      s.ministry || 'N/A',
      s.department || 'N/A',
      s.category || 'N/A',
      s.status || 'N/A',
      s.benefit || 'N/A',
      s.deadline ? new Date(s.deadline).toLocaleDateString() : 'N/A'
    ]);
  } else if (reportType === 'department-analytics') {
    title = 'Department Analytics Report';
    let policyFilter = { ...query };
    if (ministry && ministry !== 'All Ministries') {
      policyFilter.ministry = ministry;
    }
    if (user && user.role === 'government') {
      policyFilter.createdBy = user._id;
    }
    const policies = await Policy.find(policyFilter);

    let schemeFilter = { ...query };
    if (ministry && ministry !== 'All Ministries') {
      schemeFilter.ministry = ministry;
    }
    if (user && user.role === 'government') {
      schemeFilter.createdBy = user._id;
    }
    const schemes = await Scheme.find(schemeFilter);

    const stats = {};
    policies.forEach(p => {
      const key = `${p.ministry} - ${p.department}`;
      if (!stats[key]) stats[key] = { ministry: p.ministry, dept: p.department, policies: 0, schemes: 0 };
      stats[key].policies++;
    });

    schemes.forEach(s => {
      const key = `${s.ministry} - ${s.department}`;
      if (!stats[key]) stats[key] = { ministry: s.ministry, dept: s.department, policies: 0, schemes: 0 };
      stats[key].schemes++;
    });

    headers = ['Ministry', 'Department', 'Total Policies', 'Total Schemes'];
    rows = Object.values(stats).map(s => [
      s.ministry || 'N/A',
      s.dept || 'N/A',
      s.policies,
      s.schemes
    ]);
  } else if (reportType === 'citizen-engagement') {
    title = 'Citizen Engagement Report';
    let searchFilter = { ...query };
    if (user && user.role === 'government') {
      searchFilter.user = user._id;
    }
    const histories = await SearchHistory.find(searchFilter).sort({ createdAt: -1 }).limit(100);
    headers = ['Search Term', 'Filter Category', 'Filter State', 'Results Count', 'Searched On'];
    rows = histories.map(h => [
      h.query || '(Empty Search)',
      h.filters?.category || 'All',
      h.filters?.state || 'National',
      h.resultsCount || 0,
      h.createdAt ? new Date(h.createdAt).toLocaleString() : 'N/A'
    ]);
  } else {
    // Custom/default combo
    title = `PolicyGPT Custom Data Report (${ministry || 'All Ministries'})`;
    let policyFilter = { ...query };
    if (ministry && ministry !== 'All Ministries') {
      policyFilter.ministry = ministry;
    }
    if (user && user.role === 'government') {
      policyFilter.createdBy = user._id;
    }
    const policies = await Policy.find(policyFilter).sort({ createdAt: -1 }).limit(50);
    headers = ['Type', 'Identifier', 'Title', 'Ministry/Dept', 'Category', 'Status', 'Date'];
    rows = policies.map(p => [
      'Policy',
      p.policyId || 'N/A',
      p.title || 'N/A',
      `${p.ministry} - ${p.department}`,
      p.category || 'N/A',
      p.status || 'N/A',
      p.createdAt ? new Date(p.createdAt).toLocaleDateString() : 'N/A'
    ]);

    let schemeFilter = { ...query };
    if (ministry && ministry !== 'All Ministries') {
      schemeFilter.ministry = ministry;
    }
    if (user && user.role === 'government') {
      schemeFilter.createdBy = user._id;
    }
    const schemes = await Scheme.find(schemeFilter).sort({ createdAt: -1 }).limit(50);
    schemes.forEach(s => {
      rows.push([
        'Scheme',
        s.schemeId || 'N/A',
        s.title || 'N/A',
        `${s.ministry} - ${s.department}`,
        s.category || 'N/A',
        s.status || 'N/A',
        s.createdAt ? new Date(s.createdAt).toLocaleDateString() : 'N/A'
      ]);
    });
  }

  return { title, headers, rows };
};

// @desc    Export report as PDF
// @route   POST /api/reports/export/pdf
// @access  Private (Admin/Government)
const exportApplicationsPDF = async (req, res, next) => {
  try {
    const { reportType, dateRange, ministry, extraFilters } = req.body;

    // 1. Fetch & format data
    const { title, headers, rows } = await prepareReportData(reportType, dateRange, ministry, req.user, extraFilters);

    // 2. Setup path
    const filename = `report-${reportType || 'custom'}-${Date.now()}.pdf`;
    const outputPath = path.join(reportsDir, filename);

    // 3. Generate PDF
    await generateGenericReportPDF(title, headers, rows, outputPath);

    // 4. Save Report reference in DB
    const report = new Report({
      name: filename,
      type: 'pdf',
      generatedBy: req.user._id,
      path: outputPath,
      url: `/uploads/reports/${filename}`,
      fileSize: `${(fs.statSync(outputPath).size / 1024).toFixed(2)} KB`
    });
    await report.save();

    await Notification.create({
      user: req.user._id,
      type: 'system',
      title: 'Report Generated',
      message: `A new PDF report "${filename}" has been generated successfully.`,
      priority: 'low'
    });

    // 5. Audit Log
    await AuditLog.create({
      userId: req.user._id,
      user: req.user.name,
      role: req.user.role,
      action: 'Exported PDF Report',
      resource: `Report ID: ${report._id}`,
      ip: req.ip,
      severity: 'info'
    });

    res.status(200).json({
      success: true,
      message: 'PDF Report exported successfully.',
      data: report
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Export report as Excel
// @route   POST /api/reports/export/excel
// @access  Private (Admin/Government)
const exportApplicationsExcel = async (req, res, next) => {
  try {
    const { reportType, dateRange, ministry, extraFilters } = req.body;

    // 1. Fetch & format data
    const { title, headers, rows } = await prepareReportData(reportType, dateRange, ministry, req.user, extraFilters);

    // 2. Setup path
    const filename = `report-${reportType || 'custom'}-${Date.now()}.xlsx`;
    const outputPath = path.join(reportsDir, filename);

    // 3. Generate Excel
    await generateGenericReportExcel(title, headers, rows, outputPath);

    // 4. Save Report reference in DB
    const report = new Report({
      name: filename,
      type: 'excel',
      generatedBy: req.user._id,
      path: outputPath,
      url: `/uploads/reports/${filename}`,
      fileSize: `${(fs.statSync(outputPath).size / 1024).toFixed(2)} KB`
    });
    await report.save();

    await Notification.create({
      user: req.user._id,
      type: 'system',
      title: 'Report Generated',
      message: `A new Excel report "${filename}" has been generated successfully.`,
      priority: 'low'
    });

    // 5. Audit Log
    await AuditLog.create({
      userId: req.user._id,
      user: req.user.name,
      role: req.user.role,
      action: 'Exported Excel Report',
      resource: `Report ID: ${report._id}`,
      ip: req.ip,
      severity: 'info'
    });

    res.status(200).json({
      success: true,
      message: 'Excel Report exported successfully.',
      data: report
    });
  } catch (error) {
    next(error);
  }
};

// @desc    List all exported reports
// @route   GET /api/reports
// @access  Private (Admin/Government)
const getReportsList = async (req, res, next) => {
  try {
    let reportFilter = {};
    if (req.user.role === 'government') {
      reportFilter.generatedBy = req.user._id;
    }
    const reports = await Report.find(reportFilter)
      .populate('generatedBy', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: reports.length,
      data: reports
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  exportApplicationsPDF,
  exportApplicationsExcel,
  getReportsList
};
