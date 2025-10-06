// import PDFDocument from 'pdfkit';
// import moment from 'moment';
// import axios from 'axios';
// import path from 'path';

// export const generateEmployeePDF = (employee) => {
//   return new Promise(async (resolve, reject) => {
//     try {
//       const doc = new PDFDocument({ size: 'A4', margin: 0 });
//       const chunks = [];
//       const currentDate = moment().format('MMMM Do YYYY, h:mm A');

//       doc.on('data', (chunk) => chunks.push(chunk));
//       doc.on('end', () => resolve(Buffer.concat(chunks)));
//       doc.on('error', reject);

//       const primaryColor = '#02929A';
//       const accentColor = '#D9EFF0';
//       const lightBg = '#F5F7FA';
//       const sectionBg1 = '#E8F5F6';
//       // const sectionBg2 = '#FFF3E0';
//       // const sectionBg3 = '#F3E5F5';
//       // const sectionBg4 = '#E8F5E9';
//       const darkText = '#2C3E50';
//       const lightText = '#7F8C8D';
//       const white = '#FFFFFF';

//       const pageWidth = doc.page.width;
//       const pageHeight = doc.page.height;

//       doc.rect(0, 0, pageWidth, 200).fill(primaryColor);

//       const drawHexagon = (x, y, size, fillColor, opacity = 0.3) => {
//         doc.save();
//         doc.opacity(opacity);
//         doc.polygon(
//           [x, y - size],
//           [x + size * 0.866, y - size * 0.5],
//           [x + size * 0.866, y + size * 0.5],
//           [x, y + size],
//           [x - size * 0.866, y + size * 0.5],
//           [x - size * 0.866, y - size * 0.5]
//         ).fill(fillColor);
//         doc.restore();
//       };

//       drawHexagon(pageWidth - 80, 40, 30, white, 0.2);
//       drawHexagon(pageWidth - 50, 90, 20, white, 0.15);
//       drawHexagon(pageWidth - 120, 110, 25, accentColor, 0.3);
//       drawHexagon(pageWidth - 30, 150, 35, white, 0.1);

//       const logoPath = process.env.LOGO_PATH
//         ? path.resolve(process.env.LOGO_PATH)
//         : path.resolve('./assets/Background.png');

//       const logoSize = 80;
//       try {
//         doc.image(logoPath, 40, 30, { width: logoSize, height: logoSize, align: 'center', valign: 'center' });
//       } catch (err) {
//         console.error('Logo image not found:', err);
//         doc.fillColor(primaryColor).fontSize(24).font('Helvetica-Bold')
//           .text('PB', 40, 50, { width: 80, align: 'center' });
//       }



//       doc.fillColor(white).fontSize(36).font('Helvetica-Bold')
//         .text('ProBook', 40, 130);
//       doc.fontSize(16).font('Helvetica')
//         .text('Employee Information Report', 40, 165);

//       let yPos = 230;
//       const fieldHeight = 35;
//       const col1X = 60;
//       const col2X = pageWidth / 2 + 20;
//       const colWidth = pageWidth / 2 - 80;

//       const addSectionHeader = (title, bgColor) => {
//         if (yPos + 50 > pageHeight - 80) {
//           doc.addPage();
//           yPos = 30;
//         }

//         const sectionStartY = yPos;

//         const headerHeight = 40;
//         doc.save();
//         doc.roundedRect(40, yPos - 10, pageWidth - 80, headerHeight, 0)
//           .fill(bgColor);
//         doc.restore();

//         doc.rect(50, yPos, 5, 20).fill(primaryColor);

//         doc.fillColor('#000000')
//           .fontSize(18)
//           .font('Helvetica-Bold')
//           .text(title, 65, yPos + 2);

//         doc.moveTo(50, yPos + 28)
//           .lineTo(pageWidth - 50, yPos + 28)
//           .strokeColor('#E0E0E0')
//           .lineWidth(2)
//           .stroke();

//         yPos += headerHeight + 10;

//         return { startY: sectionStartY, bgColor: bgColor };
//       };


//       const addField = (label, value, x, isLeftColumn) => {
//         if (yPos + fieldHeight > pageHeight - 80) {
//           doc.addPage();
//           yPos = 30;
//         }

//         doc.fontSize(10).font('Helvetica-Bold').fillColor(lightText)
//           .text(label, x, yPos, { width: colWidth });

//         doc.fontSize(11).font('Helvetica').fillColor(darkText)
//           .text(value || 'N/A', x, yPos + 14, { width: colWidth });

//         if (!isLeftColumn) {
//           yPos += fieldHeight;
//         }
//       };

//       const drawSectionBackground = (startY, endY, bgColor) => {
//         const adjustedStartY = startY + 40;
//         doc.save();
//         doc.roundedRect(40, adjustedStartY - 10, pageWidth - 80, endY - startY + 20 - 40, 0)
//           .fill(bgColor);
//         doc.restore();
//       };


//       let sectionInfo = addSectionHeader('Personal Information', sectionBg1);
//       let sectionStartY = sectionInfo.startY;
//       let currentRowY = yPos;

//       const personalInfoFields = [
//         ['Full Name', employee.name],
//         ['Phone Number', employee.phone],
//         ['Gender', employee.gender],
//         ['Parent Contact', employee.parentNo],
//         ['Date of Birth', moment(employee.dob).format('DD MMM YYYY')],
//         ['Address', employee.address],
//         ["Father's Name", employee.fatherName],
//         ["Mother's Name", employee.motherName]
//       ];

//       const personalInfoHeight = Math.ceil(personalInfoFields.length / 2) * fieldHeight + 55;
//       drawSectionBackground(sectionStartY, sectionStartY + personalInfoHeight, sectionBg1);

//       for (let i = 0; i < personalInfoFields.length; i += 2) {
//         currentRowY = yPos;
//         addField(personalInfoFields[i][0], personalInfoFields[i][1], col1X, true);
//         if (i + 1 < personalInfoFields.length) {
//           yPos = currentRowY;
//           addField(personalInfoFields[i + 1][0], personalInfoFields[i + 1][1], col2X, false);
//         } else {
//           yPos += fieldHeight;
//         }
//       }

//       yPos += 30;

//       sectionInfo = addSectionHeader('Job Details', sectionBg1);
//       sectionStartY = sectionInfo.startY;

//       const jobDetailsFields = [
//         ['Joining Date', moment(employee.joiningDate).format('DD MMM YYYY')],
//         ['Salary', `₹${employee.salary}`],
//         ['Education', employee.education],
//         ['Hiring Type', employee.hiringType],
//         ['Skills', employee.skills],
//         ['', ''] 
//       ];

//       const jobDetailsHeight = Math.ceil(jobDetailsFields.length / 2) * fieldHeight + 55;
//       drawSectionBackground(sectionStartY, sectionStartY + jobDetailsHeight, sectionBg1);

//       for (let i = 0; i < jobDetailsFields.length - 1; i += 2) {
//         currentRowY = yPos;
//         addField(jobDetailsFields[i][0], jobDetailsFields[i][1], col1X, true);
//         if (i + 1 < jobDetailsFields.length - 1) {
//           yPos = currentRowY;
//           addField(jobDetailsFields[i + 1][0], jobDetailsFields[i + 1][1], col2X, false);
//         } else {
//           yPos += fieldHeight;
//         }
//       }

//       yPos += 30;

//       sectionInfo = addSectionHeader('Visa Details', sectionBg1);
//       sectionStartY = sectionInfo.startY;

//       const visaDetailsFields = [
//         ['Visa Type', employee.visaType],
//         ['Passport Number', employee.passportNo],
//         ['Visa Company', employee.visaCoName],
//         ['Reference', employee.empReferenceName]
//       ];

//       const visaDetailsHeight = Math.ceil(visaDetailsFields.length / 2) * fieldHeight + 55;
//       drawSectionBackground(sectionStartY, sectionStartY + visaDetailsHeight, sectionBg1);

//       for (let i = 0; i < visaDetailsFields.length; i += 2) {
//         currentRowY = yPos;
//         addField(visaDetailsFields[i][0], visaDetailsFields[i][1], col1X, true);
//         if (i + 1 < visaDetailsFields.length) {
//           yPos = currentRowY;
//           addField(visaDetailsFields[i + 1][0], visaDetailsFields[i + 1][1], col2X, false);
//         } else {
//           yPos += fieldHeight;
//         }
//       }

//       yPos += 30;

//       if (employee.employeeImages && employee.employeeImages.length > 0) {
//         sectionInfo = addSectionHeader('Identity Proof', sectionBg1);
//         sectionStartY = sectionInfo.startY;

//         const imgSize = 90;
//         const imgSpacing = 20;
//         const startX = 60;

//         const identityProofHeight = 120 + 55;
//         drawSectionBackground(sectionStartY, sectionStartY + identityProofHeight, sectionBg1);

//         for (let idx = 0; idx < Math.min(employee.employeeImages.length, 3); idx++) {
//           const img = employee.employeeImages[idx];
//           const imgX = startX + idx * (imgSize + imgSpacing);

//           if (yPos + imgSize + 20 > pageHeight - 80) {
//             doc.addPage();
//             yPos = 30;
//           }

//           doc.roundedRect(imgX - 5, yPos - 5, imgSize + 10, imgSize + 10, 5)
//             .fill(white)
//             .strokeColor('#E0E0E0').lineWidth(2).stroke();

//           try {
//             const response = await axios.get(img.url, { responseType: 'arraybuffer', timeout: 5000 });
//             const imageBuffer = Buffer.from(response.data);
//             doc.image(imageBuffer, imgX, yPos, { fit: [imgSize, imgSize], align: 'center', valign: 'center' });
//           } catch {
//             doc.fontSize(9).fillColor(lightText).font('Helvetica')
//               .text('Image unavailable', imgX, yPos + imgSize / 2 - 5, { width: imgSize, align: 'center' });
//           }
//         }

//         yPos += 120;
//       }

//       const footerY = pageHeight - 50;
//       doc.rect(0, footerY - 10, pageWidth, 60).fill(lightBg);

//       doc.fontSize(9).fillColor(lightText).font('Helvetica')
//         .text('Generated by ProBook', 0, footerY + 5, { align: 'center' });
//       doc.fontSize(8).fillColor(lightText)
//         .text(`Report Generated: ${currentDate}`, 0, footerY + 20, { align: 'center' });
//       doc.fontSize(8).fillColor(lightText)
//         .text(`© ${new Date().getFullYear()} ProBook. All Rights Reserved.`, 0, footerY + 32, { align: 'center' });

//       doc.end();
//     } catch (error) {
//       reject(error);
//     }
//   });
// };




import PDFDocument from 'pdfkit';
import moment from 'moment';
import axios from 'axios';
import path from 'path';

export const generateEmployeePDF = (employee) => {
  return new Promise(async (resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: 'A4', margin: 0 });
      const chunks = [];
      const currentDate = moment().format('DD.MM.YYYY');

      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      const headerBg = '#FFFFFF';
      const nameBg = '#E8D4B8'; 
      const tableBorder = '#000000';
      const labelBg = '#F5F5F5';
      const blueLinkColor = '#0066CC';
      const darkText = '#000000';
      const lightText = '#666666';

      const pageWidth = doc.page.width;
      const pageHeight = doc.page.height;
      const margin = 30;

      let yPos = 20;

      doc.fontSize(14).font('Helvetica-Bold').fillColor(darkText)
        .text('COMPANY EMPLOYEE DETAILS', margin, yPos);
      
      yPos += 20;
      
      doc.fontSize(9).font('Helvetica').fillColor(darkText)
        .text('PET NAME', margin, yPos);
      
      yPos += 12;
      
      doc.fontSize(10).font('Helvetica').fillColor(darkText)
        .text(employee.employeeId || 'XXX11', margin, yPos);

      const photoWidth = 100;
      const photoHeight = 120;
      const photoX = pageWidth - margin - photoWidth;
      const photoY = 40;

      doc.rect(photoX, photoY, photoWidth, photoHeight)
        .lineWidth(1.5)
        .stroke(tableBorder);

      if (employee.photo) {
        try {
          const response = await axios.get(employee.photo, { 
            responseType: 'arraybuffer', 
            timeout: 5000 
          });
          const imageBuffer = Buffer.from(response.data);
          doc.image(imageBuffer, photoX + 2, photoY + 2, { 
            fit: [photoWidth - 4, photoHeight - 4], 
            align: 'center', 
            valign: 'center' 
          });
        } catch (err) {
          console.error('Photo not available');
        }
      }

      yPos += 25;

      const surnameBoxHeight = 80;
      const surnameBoxWidth = pageWidth - 2 * margin - photoWidth - 20;
      
      doc.rect(margin, yPos, surnameBoxWidth, surnameBoxHeight)
        .fill(nameBg);

      const nameParts = (employee.name || '').split(' ');
      const surname = nameParts[nameParts.length - 1] || 'SURNAME';
      const firstName = nameParts[0] || 'FIRST NAME';
      const middleName = nameParts.slice(1, -1).join(' ') || 'MIDDLE NAME';

      doc.fontSize(32).font('Helvetica-Bold').fillColor(darkText)
        .text(surname.toUpperCase(), margin + 10, yPos + 15, {
          width: surnameBoxWidth - 20
        });

      doc.fontSize(11).font('Helvetica').fillColor('#8B7355')
        .text(firstName.toUpperCase(), margin + 10, yPos + 50);
      
      doc.fontSize(11).font('Helvetica').fillColor('#8B7355')
        .text(middleName.toUpperCase(), margin + 10, yPos + 65);

      yPos += surnameBoxHeight + 30;

      const col1X = margin;
      const col1Width = 180;
      const col2X = col1X + col1Width + 20;
      const col2Width = pageWidth - col2X - margin;

      const drawTableRow = (label, value, x, width, isHeader = false) => {
        const rowHeight = 22;
        
        if (yPos + rowHeight > pageHeight - 60) {
          doc.addPage();
          yPos = margin;
        }

        doc.rect(x, yPos, width * 0.45, rowHeight)
          .lineWidth(0.5)
          .stroke(tableBorder);
        
        doc.rect(x + width * 0.45, yPos, width * 0.55, rowHeight)
          .lineWidth(0.5)
          .stroke(tableBorder);

        doc.rect(x, yPos, width * 0.45, rowHeight)
          .fill(labelBg);

        doc.fontSize(8).font('Helvetica-Bold').fillColor(darkText)
          .text(label, x + 5, yPos + 7, { width: width * 0.45 - 10 });
        
        doc.fontSize(8).font('Helvetica').fillColor(darkText)
          .text(value || 'N/A', x + width * 0.45 + 5, yPos + 7, { 
            width: width * 0.55 - 10 
          });

        yPos += rowHeight;
      };

      const drawSectionHeader = (title, x) => {
        if (yPos + 25 > pageHeight - 60) {
          doc.addPage();
          yPos = margin;
        }

        doc.fontSize(9).font('Helvetica-Bold').fillColor(darkText)
          .text(title, x, yPos);
        
        yPos += 18;
      };

      let leftYPos = yPos;
      yPos = leftYPos;

      drawSectionHeader('CONTACTS NO.:-', col1X, col1Width);
      doc.fontSize(8).font('Helvetica').fillColor(lightText)
        .text(`Self: ${employee.phone || '+91-XXXXXXXXX'}`, col1X, yPos);
      yPos += 12;
      doc.fontSize(8).font('Helvetica').fillColor(lightText)
        .text(`Parents: ${employee.parentNo || '+91-XXXXXXXXXX'}`, col1X, yPos);
      yPos += 20;

      drawSectionHeader('ADDRESS:-', col1X, col1Width);
      doc.fontSize(8).font('Helvetica').fillColor(lightText)
        .text(`City: ${employee.city || 'XXXX'}`, col1X, yPos);
      yPos += 12;
      doc.fontSize(8).font('Helvetica').fillColor(lightText)
        .text(`State: ${employee.state || 'XXXX'}, Pin Code: ${employee.pincode || 'XXXX'}`, col1X, yPos);
      yPos += 20;

      drawSectionHeader('EDUCATION:', col1X, col1Width);
      doc.fontSize(8).font('Helvetica').fillColor(lightText)
        .text(employee.education || '12th', col1X, yPos);
      yPos += 20;

      drawSectionHeader('SKILLS:', col1X, col1Width);
      const skills = employee.skills ? employee.skills.split(',') : [
        'Handling 222 Withdrawal Charg',
        'In House or Branch Work',
        'Money Passez'
      ];
      
      skills.forEach(skill => {
        doc.fontSize(8).font('Helvetica').fillColor(darkText)
          .text(`• ${skill.trim()}`, col1X, yPos);
        yPos += 12;
      });

      yPos = leftYPos;

      drawTableRow('FATHER NAME', employee.fatherName || 'XXXXXX XXXXX', col2X, col2Width);
      
      drawTableRow('MOTHER NAME', employee.motherName || 'XXXXXX XXXXX', col2X, col2Width);
      
      drawTableRow('GENDER', (employee.gender || 'MALE') ,col2X, col2Width);
      
      drawTableRow('PASSPORT NO.', employee.passportNo || 'XXXXXXX', col2X, col2Width);
      
      drawTableRow('D.O.B', employee.dob ? moment(employee.dob).format('YYYY-MM-DD') : 'YYYY-MM-DD', col2X, col2Width);
      
      drawTableRow('Joining Date', employee.joiningDate ? moment(employee.joiningDate).format('YYYY-MM-DD') : 'YYYY-MM-DD', col2X, col2Width);
      
      drawTableRow('Salary in Inr.', employee.salary ? `${employee.salary}` : 'XXXXX', col2X, col2Width);
      
      drawTableRow('Visa Type', (employee.visaType || 'Self Empl Visa'), col2X, col2Width);
      
      drawTableRow('Visa Co.Name', employee.visaCoName || 'Nill', col2X, col2Width);
      
      drawTableRow('Hiring Type', (employee.hiringType || 'Agent Hiring'), col2X, col2Width);
      
      drawTableRow('Ref. Name', employee.empReferenceName || 'XXXXXX XXXXX', col2X, col2Width);

      yPos = pageHeight - 40;
      doc.fontSize(8).font('Helvetica').fillColor(lightText)
        .text(`Prepared By:- ProBook Management |    Date: ${currentDate}`, 0, yPos, {
          align: 'center',
          width: pageWidth
        });

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};