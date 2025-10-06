// import Contact from '../models/Contact.js';
// import { CONTACT_TYPES } from '../config/constants.js';
// import {fieldsMapper} from '../utils/fieldsMapper.js';
// import { Parser } from 'json2csv';

// export const processCSV = async (csvData, userId) => {
//   const results = {
//     success: 0,
//     errors: 0,
//     errorsList: []
//   };

//   for (const row of csvData) {
//     try {
//       let contactData = {};

//       if (row.type === CONTACT_TYPES.CLIENT) {
//         contactData = {
//           type: CONTACT_TYPES.CLIENT,
//           name: row.groupName,
//           phone: row.branchOwnerMobileNo,
//           branchOwnerName: row.branchOwnerName,
//           branchName: row.branchName,
//           referenceName: row.referenceName,
//           referenceMobNo: row.referenceMobNo,
//           note: row.note
//         };
//       } else if (row.type === CONTACT_TYPES.VENDOR) {
//         contactData = {
//           type: CONTACT_TYPES.VENDOR,
//           name: row.name,
//           phone: row.mobileNo,
//           vendorReferenceName: row.referenceName,
//           vendorReferenceMobNo: row.referenceMobNo,
//           vendorGroupName: row.groupName,
//           note: row.note,
//           identityProof: row.identityProof
//         };
//       } else if (row.type === CONTACT_TYPES.CUSTOMER) {
//         contactData = {
//           type: CONTACT_TYPES.CUSTOMER,
//           name: row.name,
//           phone: row.phone,
//           customerId: row.id,
//           branch: row.branch,
//           note: row.note
//         };
//       } else if (row.type === CONTACT_TYPES.EMPLOYEE) {
//         contactData = {
//           type: CONTACT_TYPES.EMPLOYEE,
//           name: row.name,
//           phone: row.phone,
//           parentNo: row.parentNo,
//           address: row.address,
//           education: row.education,
//           skills: row.skills,
//           fatherName: row.fatherName,
//           motherName: row.motherName,
//           gender: row.gender,
//           passportNo: row.passportNo,
//           dob: row.dob,
//           joiningDate: row.joiningDate,
//           salary: row.salary,
//           visaType: row.visaType,
//           visaCoName: row.visaCoName,
//           hiringType: row.hiringType,
//           empReferenceName: row.referenceName,
//           note: row.note,
//           employeeImages: row.employeeImages
//         };
//       } else if (row.type === CONTACT_TYPES.PRIVATE) {
//         console.log(row, "row in private");
//         contactData = {
//           type: CONTACT_TYPES.PRIVATE,
//           name: row.name,
//           phone: row.phone,
//           privateEmail: row.email,
//           note: row.note,
//           privateImages: row.privateImages
//         };
//       } else {
//         contactData = {
//           type: CONTACT_TYPES.PRIVATE,
//           name: row.name,
//           phone: row.phone,
//           note: row.note
//         };
//       }

//       if (row.type === CONTACT_TYPES.CUSTOMER && row.phone && row.branch) {
//         const existingCustomer = await Contact.findOne({
//           phone: row.phone,
//           type: CONTACT_TYPES.CUSTOMER
//         });

//         if (existingCustomer) {
//           await Contact.findByIdAndUpdate(
//             existingCustomer._id,
//             { ...contactData, branch: row.branch },
//             { new: true }
//           );
//           results.success++;
//           continue;
//         }
//       }
//       console.log(contactData, "contactData in csv service");
//       const contact = new Contact({
//         ...contactData,
//         createdBy: userId
//       });

//       await contact.save();
//       results.success++;
//     } catch (error) {
//       results.errors++;
//       results.errorsList.push({
//         row,
//         error: error.message
//       });
//     }
//   }

//   return results;
// };

// // export const generateCsvTemplate = (type) => {
// //   const fields = fieldsMapper(type);
// //   const parser = new Parser({ fields });
// //   const csv = parser.parse([]);
// //   return csv;
// // };




// services/xlsxService.js
import Contact from '../models/Contact.js';
import { CONTACT_TYPES } from '../config/constants.js';

export const processXLSX = async (rows, userId) => {
  const results = {
    success: 0,
    errors: 0,
    errorsList: []
  };

  for (const row of rows) {
    try {
      let contactData = {};

      if (row.type === CONTACT_TYPES.CLIENT) {
        contactData = {
          type: CONTACT_TYPES.CLIENT,
          name: row.groupName,
          phone: row.branchOwnerMobileNo,
          branchOwnerName: row.branchOwnerName,
          branchName: row.branchName,
          referenceName: row.referenceName,
          referenceMobNo: row.referenceMobNo,
          note: row.note
        };
      } else if (row.type === CONTACT_TYPES.VENDOR) {
        contactData = {
          type: CONTACT_TYPES.VENDOR,
          name: row.name,
          phone: row.mobileNo,
          vendorReferenceName: row.referenceName,
          vendorReferenceMobNo: row.referenceMobNo,
          vendorGroupName: row.groupName,
          note: row.note,
          identityProof: row.identityProof
        };
      } else if (row.type === CONTACT_TYPES.CUSTOMER) {
        contactData = {
          type: CONTACT_TYPES.CUSTOMER,
          name: row.name,
          phone: row.phone,
          customerId: row.id,
          branch: row.branch,
          note: row.note
        };
      } else if (row.type === CONTACT_TYPES.EMPLOYEE) {
        contactData = {
          type: CONTACT_TYPES.EMPLOYEE,
          name: row.name,
          phone: row.phone,
          parentNo: row.parentNo,
          address: row.address,
          education: row.education,
          skills: row.skills,
          fatherName: row.fatherName,
          motherName: row.motherName,
          gender: row.gender,
          passportNo: row.passportNo,
          dob: row.dob,
          joiningDate: row.joiningDate,
          salary: row.salary,
          visaType: row.visaType,
          visaCoName: row.visaCoName,
          hiringType: row.hiringType,
          empReferenceName: row.referenceName,
          note: row.note,
          employeeImages: row.employeeImages
        };
      } else if (row.type === CONTACT_TYPES.PRIVATE) {
        contactData = {
          type: CONTACT_TYPES.PRIVATE,
          name: row.name,
          phone: row.phone,
          privateEmail: row.email,
          note: row.note,
          privateImages: row.privateImages
        };
      } else {
        contactData = {
          type: CONTACT_TYPES.PRIVATE,
          name: row.name,
          phone: row.phone,
          note: row.note
        };
      }

      // Customer update logic
      if (row.type === CONTACT_TYPES.CUSTOMER && row.phone && row.branch) {
        const existingCustomer = await Contact.findOne({
          phone: row.phone,
          type: CONTACT_TYPES.CUSTOMER
        });

        if (existingCustomer) {
          await Contact.findByIdAndUpdate(
            existingCustomer._id,
            { ...contactData, branch: row.branch },
            { new: true }
          );
          results.success++;
          continue;
        }
      }

      const contact = new Contact({
        ...contactData,
        createdBy: userId
      });

      await contact.save();
      results.success++;

    } catch (error) {
      results.errors++;
      results.errorsList.push({
        row,
        error: error.message
      });
    }
  }

  return results;
};
