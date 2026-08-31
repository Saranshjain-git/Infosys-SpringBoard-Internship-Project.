const PDFDocument = require('pdfkit');
const fs = require('fs');

const generateApplicationsReportPDF = (applications, outputPath, title = 'PolicyGPT Applications Report') => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 40 });
      const writeStream = fs.createWriteStream(outputPath);

      doc.pipe(writeStream);

      // Header Banner
      doc.rect(0, 0, doc.page.width, 100).fill('#2F6F5E');
      
      doc.fillColor('#FFFFFF')
         .fontSize(22)
         .font('Helvetica-Bold')
         .text('PolicyGPT AI Portal', 40, 30);
         
      doc.fontSize(10)
         .font('Helvetica')
         .text('Official Government Policy & Scheme Analytics', 40, 58);
      
      doc.moveDown(4);

      // Document Title
      doc.fillColor('#1C3530')
         .fontSize(16)
         .font('Helvetica-Bold')
         .text(title, 40, 120);

      doc.fontSize(10)
         .font('Helvetica')
         .fillColor('#6B8C82')
         .text(`Generated On: ${new Date().toLocaleString()}`, 40, 140);
         
      doc.moveDown(2);

      // Table layout for Applications
      let y = 170;
      
      // Table Header
      doc.rect(40, y, doc.page.width - 80, 20).fill('#E7F3EF');
      doc.fillColor('#2F6F5E')
         .font('Helvetica-Bold')
         .fontSize(9)
         .text('ID', 45, y + 6)
         .text('Citizen', 130, y + 6)
         .text('Scheme', 230, y + 6)
         .text('Status', 390, y + 6)
         .text('Submitted', 470, y + 6);
         
      y += 20;

      doc.font('Helvetica').fillColor('#1C3530');
      
      applications.forEach((app, idx) => {
        // Handle pagination height
        if (y > 700) {
          doc.addPage();
          y = 50;
        }

        // Zebra striping
        if (idx % 2 === 0) {
          doc.rect(40, y, doc.page.width - 80, 20).fill('#FAFAF7');
        }
        
        doc.fillColor('#1C3530')
           .text(app.applicationId || `APP-${app._id.toString().substring(18)}`, 45, y + 6)
           .text(app.user ? app.user.name : 'Unknown', 130, y + 6, { width: 90, ellipsis: true })
           .text(app.scheme ? app.scheme.title : 'N/A', 230, y + 6, { width: 150, ellipsis: true })
           .text(app.status, 390, y + 6)
           .text(app.submittedAt ? new Date(app.submittedAt).toLocaleDateString() : 'N/A', 470, y + 6);
        
        y += 20;
      });

      // Footer
      doc.fontSize(8)
         .fillColor('#A0B4AE')
         .text('CONFIDENTIAL • FOR INTERNAL USE ONLY • GENERATED VIA POLICYGPT AI', 40, doc.page.height - 30, { align: 'center' });

      doc.end();

      writeStream.on('finish', () => resolve(outputPath));
      writeStream.on('error', (err) => reject(err));
    } catch (error) {
      reject(error);
    }
  });
};

const generatePolicyDetailPDF = (policy, outputPath) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 40 });
      const writeStream = fs.createWriteStream(outputPath);

      doc.pipe(writeStream);

      // Header Banner
      doc.rect(0, 0, doc.page.width, 100).fill('#2F6F5E');
      
      doc.fillColor('#FFFFFF')
         .fontSize(22)
         .font('Helvetica-Bold')
         .text('PolicyGPT AI Portal', 40, 30);
         
      doc.fontSize(10)
         .font('Helvetica')
         .text('Official Policy Detail Document', 40, 58);
      
      doc.moveDown(4);

      // Document Title
      doc.fillColor('#1C3530')
         .fontSize(16)
         .font('Helvetica-Bold')
         .text(policy.title || 'Policy Detail', 40, 120);

      doc.fontSize(9)
         .font('Helvetica')
         .fillColor('#6B8C82')
         .text(`Generated On: ${new Date().toLocaleString()}`, 40, 140);
         
      doc.moveDown(2);

      let y = 160;

      // Draw a metadata box
      doc.rect(40, y, doc.page.width - 80, 85).fill('#FAFAF7');
      doc.rect(40, y, doc.page.width - 80, 85).stroke('#2F6F5E');

      doc.fillColor('#2F6F5E').font('Helvetica-Bold').fontSize(9);
      doc.text('Policy ID:', 50, y + 10).text('Ministry:', 50, y + 25).text('Department:', 50, y + 40).text('Category:', 50, y + 55).text('Status:', 50, y + 70);
      
      doc.fillColor('#1C3530').font('Helvetica');
      doc.text(policy.policyId || 'N/A', 130, y + 10);
      doc.text(policy.ministry || 'N/A', 130, y + 25);
      doc.text(policy.department || 'N/A', 130, y + 40);
      doc.text(policy.category || 'N/A', 130, y + 55);
      doc.text(policy.status || 'N/A', 130, y + 70);

      doc.fillColor('#2F6F5E').font('Helvetica-Bold');
      doc.text('Scope:', 320, y + 10).text('Created Date:', 320, y + 25).text('Updated Date:', 320, y + 40);
      
      doc.fillColor('#1C3530').font('Helvetica');
      doc.text(policy.state || 'National', 400, y + 10);
      doc.text(policy.createdAt ? new Date(policy.createdAt).toLocaleDateString() : 'N/A', 400, y + 25);
      doc.text(policy.updatedAt ? new Date(policy.updatedAt).toLocaleDateString() : 'N/A', 400, y + 40);

      y += 105;

      // Policy Description Section
      doc.fillColor('#2F6F5E').font('Helvetica-Bold').fontSize(12).text('1. Policy Description', 40, y);
      doc.rect(40, y + 15, doc.page.width - 80, 1).fill('#E7F3EF');
      y += 25;

      doc.fillColor('#1C3530').font('Helvetica').fontSize(10);
      doc.text(policy.description || 'No description provided.', 40, y, { width: doc.page.width - 80, align: 'justify' });
      y += doc.heightOfString(policy.description || 'No description provided.', { width: doc.page.width - 80 }) + 20;

      // Check pagination height
      if (y > 650) {
        doc.addPage();
        y = 50;
      }

      // Benefits Section
      doc.fillColor('#2F6F5E').font('Helvetica-Bold').fontSize(12).text('2. Key Benefits', 40, y);
      doc.rect(40, y + 15, doc.page.width - 80, 1).fill('#E7F3EF');
      y += 25;

      doc.fillColor('#1C3530').font('Helvetica').fontSize(10);
      doc.text(policy.benefits || 'No benefit details specified.', 40, y, { width: doc.page.width - 80 });
      y += doc.heightOfString(policy.benefits || 'No benefit details specified.', { width: doc.page.width - 80 }) + 20;

      if (y > 650) {
        doc.addPage();
        y = 50;
      }

      // Eligibility Criteria Section
      doc.fillColor('#2F6F5E').font('Helvetica-Bold').fontSize(12).text('3. Eligibility Criteria', 40, y);
      doc.rect(40, y + 15, doc.page.width - 80, 1).fill('#E7F3EF');
      y += 25;

      doc.fillColor('#1C3530').font('Helvetica').fontSize(10);
      if (policy.eligibility && policy.eligibility.length > 0) {
        policy.eligibility.forEach((criterion, idx) => {
          doc.text(`${idx + 1}. ${criterion}`, 45, y);
          y += 18;
          if (y > 700) {
            doc.addPage();
            y = 50;
          }
        });
        y += 10;
      } else {
        doc.text('No eligibility criteria specified.', 40, y);
        y += 20;
      }

      if (y > 650) {
        doc.addPage();
        y = 50;
      }

      // Application Process Section
      doc.fillColor('#2F6F5E').font('Helvetica-Bold').fontSize(12).text('4. Application Process', 40, y);
      doc.rect(40, y + 15, doc.page.width - 80, 1).fill('#E7F3EF');
      y += 25;

      doc.fillColor('#1C3530').font('Helvetica').fontSize(10);
      doc.text(policy.applicationProcess || 'No application instructions specified.', 40, y, { width: doc.page.width - 80 });
      y += doc.heightOfString(policy.applicationProcess || 'No application instructions specified.', { width: doc.page.width - 80 }) + 20;

      // Footer (rendered on every page)
      const range = doc.bufferedPageRange();
      for (let i = range.start; i < range.start + range.count; i++) {
        doc.switchToPage(i);
        doc.fontSize(8)
           .fillColor('#A0B4AE')
           .text(`CONFIDENTIAL • POLICY DETAIL REPORT • PAGE ${i + 1} OF ${range.count}`, 40, doc.page.height - 30, { align: 'center' });
      }

      doc.end();

      writeStream.on('finish', () => resolve(outputPath));
      writeStream.on('error', (err) => reject(err));
    } catch (error) {
      reject(error);
    }
  });
};

const generateGenericReportPDF = (title, headers, rows, outputPath) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 40, layout: 'landscape', bufferPages: true });
      const writeStream = fs.createWriteStream(outputPath);

      doc.pipe(writeStream);

      // Header Banner
      doc.rect(0, 0, doc.page.width, 80).fill('#2F6F5E');
      
      doc.fillColor('#FFFFFF')
         .fontSize(20)
         .font('Helvetica-Bold')
         .text('PolicyGPT AI Portal', 40, 20);
         
      doc.fontSize(9)
         .font('Helvetica')
         .text('Official Government Policy & Scheme Analytics', 40, 45);
      
      doc.moveDown(3);

      // Document Title
      doc.fillColor('#1C3530')
         .fontSize(14)
         .font('Helvetica-Bold')
         .text(title, 40, 95);

      doc.fontSize(8)
         .font('Helvetica')
         .fillColor('#6B8C82')
         .text(`Generated On: ${new Date().toLocaleString()}`, 40, 110);
         
      doc.moveDown(1.5);

      // Table layout
      let y = 135;
      const tableWidth = doc.page.width - 80;
      const colWidth = tableWidth / headers.length;
      
      // Table Header
      doc.rect(40, y, tableWidth, 20).fill('#E7F3EF');
      doc.fillColor('#2F6F5E')
         .font('Helvetica-Bold')
         .fontSize(8);
      
      headers.forEach((h, idx) => {
        doc.text(h, 45 + (idx * colWidth), y + 6, { width: colWidth - 10, ellipsis: true });
      });
         
      y += 20;

      doc.font('Helvetica').fillColor('#1C3530').fontSize(8);
      
      rows.forEach((row, idx) => {
        // Handle pagination height
        if (y > 520) {
          doc.addPage();
          y = 40;
          // Re-draw table header on new page
          doc.rect(40, y, tableWidth, 20).fill('#E7F3EF');
          doc.fillColor('#2F6F5E').font('Helvetica-Bold').fontSize(8);
          headers.forEach((h, hIdx) => {
            doc.text(h, 45 + (hIdx * colWidth), y + 6, { width: colWidth - 10, ellipsis: true });
          });
          y += 20;
          doc.font('Helvetica').fillColor('#1C3530').fontSize(8);
        }

        // Zebra striping
        if (idx % 2 === 0) {
          doc.rect(40, y, tableWidth, 20).fill('#FAFAF7');
        }
        
        doc.fillColor('#1C3530');
        row.forEach((val, colIdx) => {
          doc.text(String(val || ''), 45 + (colIdx * colWidth), y + 6, { width: colWidth - 10, ellipsis: true });
        });
        
        y += 20;
      });

      // Footer (rendered on every page)
      const range = doc.bufferedPageRange();
      for (let i = range.start; i < range.start + range.count; i++) {
        doc.switchToPage(i);
        doc.fontSize(7)
           .fillColor('#A0B4AE')
           .text('CONFIDENTIAL • FOR INTERNAL USE ONLY • GENERATED VIA POLICYGPT AI', 40, doc.page.height - 30, { align: 'center' });
      }

      doc.end();

      writeStream.on('finish', () => resolve(outputPath));
      writeStream.on('error', (err) => reject(err));
    } catch (error) {
      reject(error);
    }
  });
};

module.exports = {
  generateApplicationsReportPDF,
  generatePolicyDetailPDF,
  generateGenericReportPDF
};
