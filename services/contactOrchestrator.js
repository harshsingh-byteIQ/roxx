import User from '../models/User.js';
import Contact from '../models/Contact.js';
import * as AuthService from './authService.js';
import * as ContactService from './contactService.js';
import ApiError from '../utils/apiError.js';
import { CONTACT_TYPES, HTTPSTATUS } from '../config/constants.js';

export const createContactWithAuthCheck = async (contactData, user) => {
  if (user.userType === 'General' && !contactData.type) {
    contactData.type = CONTACT_TYPES.PRIVATE;
  }

  if (contactData.type === CONTACT_TYPES.CUSTOMER && contactData.phone && contactData.branch) {
    const existingCustomer = await ContactService.handleDuplicateCustomer(
      contactData.phone,
      contactData.branch,
      contactData
    );
    if (existingCustomer) {
      return existingCustomer;
    }
  }

  if ([CONTACT_TYPES.CLIENT, CONTACT_TYPES.VENDOR, CONTACT_TYPES.EMPLOYEE, CONTACT_TYPES.CUSTOMER, CONTACT_TYPES.PRIVATE, CONTACT_TYPES.MANAGER].includes(contactData.type)) {
    const mobileNo = contactData.phone || contactData.referenceMobNo;
    const existingUser = await User.findOne({ phoneNumber: mobileNo });
    if (existingUser) {
      throw new ApiError(HTTPSTATUS.BAD_REQUEST, 'User with this phone number already exists');
    } else {
      await AuthService.createUser(mobileNo, '000000', contactData.type);
    }
  }

  return await ContactService.createContact(contactData, user._id);
};
