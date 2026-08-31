const ExcelJS = require('exceljs');

const generateApplicationsReportExcel = async (applications, outputPath) => {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Scheme Applications');

  // Define Columns
  worksheet.columns = [
    { header: 'Application ID', key: 'id', width: 22 },
    { header: 'Citizen Name', key: 'name', width: 25 },
    { header: 'Citizen Email', key: 'email', width: 30 },
    { header: 'Scheme Title', key: 'scheme', width: 35 },
    { header: 'Ministry', key: 'ministry', width: 25 },
    { header: 'Department', key: 'department', width: 25 },
    { header: 'Status', key: 'status', width: 15 },
    { header: 'Submitted At', key: 'date', width: 18 },
    { header: 'Remarks', key: 'remarks', width: 30 }
  ];

  // Header Styling (Bold + PolicyGPT Green fill + White text)
  const headerRow = worksheet.getRow(1);
  headerRow.font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
  headerRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF2F6F5E' } // Green #2F6F5E
  };
  headerRow.alignment = { vertical: 'middle', horizontal: 'left' };
  headerRow.height = 25;

  // Add Data Rows
  applications.forEach(app => {
    worksheet.addRow({
      id: app.applicationId || `APP-${app._id.toString().substring(18)}`,
      name: app.user ? app.user.name : 'Unknown',
      email: app.user ? app.user.email : 'N/A',
      scheme: app.scheme ? app.scheme.title : 'N/A',
      ministry: app.scheme ? app.scheme.ministry : 'N/A',
      department: app.scheme ? app.scheme.department : 'N/A',
      status: app.status,
      date: app.submittedAt ? new Date(app.submittedAt).toLocaleDateString() : 'N/A',
      remarks: app.remarks || ''
    });
  });

  // Style cells (add thin borders)
  worksheet.eachRow({ includeHeader: false }, (row) => {
    row.eachCell((cell) => {
      cell.border = {
        top: { style: 'thin', color: { argb: 'FFE7F3EF' } },
        bottom: { style: 'thin', color: { argb: 'FFE7F3EF' } },
        left: { style: 'thin', color: { argb: 'FFE7F3EF' } },
        right: { style: 'thin', color: { argb: 'FFE7F3EF' } }
      };
      cell.font = { name: 'Calibri', size: 10 };
    });
  });

  // Save the workbook
  await workbook.xlsx.writeFile(outputPath);
  return outputPath;
};

const generateGenericReportExcel = async (title, headers, rows, outputPath) => {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet(title.substring(0, 31));

  // Define Columns
  worksheet.columns = headers.map(h => ({
    header: h,
    key: h.toLowerCase().replace(/[^a-z0-9]/g, '_'),
    width: 25
  }));

  // Header Styling (Bold + PolicyGPT Green fill + White text)
  const headerRow = worksheet.getRow(1);
  headerRow.font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
  headerRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF2F6F5E' }
  };
  headerRow.alignment = { vertical: 'middle', horizontal: 'left' };
  headerRow.height = 25;

  // Add Data Rows
  rows.forEach(r => {
    const rowObj = {};
    headers.forEach((h, idx) => {
      rowObj[h.toLowerCase().replace(/[^a-z0-9]/g, '_')] = r[idx];
    });
    worksheet.addRow(rowObj);
  });

  // Style cells (add thin borders)
  worksheet.eachRow({ includeHeader: false }, (row) => {
    row.eachCell((cell) => {
      cell.border = {
        top: { style: 'thin', color: { argb: 'FFE7F3EF' } },
        bottom: { style: 'thin', color: { argb: 'FFE7F3EF' } },
        left: { style: 'thin', color: { argb: 'FFE7F3EF' } },
        right: { style: 'thin', color: { argb: 'FFE7F3EF' } }
      };
      cell.font = { name: 'Calibri', size: 10 };
    });
  });

  // Save the workbook
  await workbook.xlsx.writeFile(outputPath);
  return outputPath;
};

module.exports = {
  generateApplicationsReportExcel,
  generateGenericReportExcel
};
