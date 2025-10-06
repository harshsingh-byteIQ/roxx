import Contact from '../models/Contact.js';
import { CONTACT_TYPES, USER_TYPES } from '../config/constants.js';
import { canUserAccessContactType } from '../middleware/permissions.js'
import ContactUpdateLog from "../models/ContactUpdateLog.js";

export const createContact = async (contactData, userId) => {
  const { phone, referenceMobNo, type } = contactData;
  const orConditions = [];
  if (phone) orConditions.push({ phone });
  if (referenceMobNo) orConditions.push({ referenceMobNo });

  let existingContact = null;
  if (orConditions.length > 0) {
    existingContact = await Contact.findOne({
      type,
      $or: orConditions
    });
  }
  if (existingContact) {
    throw new Error('Contact with this phone number and type already exists');
  }
  const contact = new Contact({
    ...contactData,
    createdBy: userId
  });
  return await contact.save();
};

export const findContactById = async (id) => {
  return await Contact.findById(id).populate('createdBy', 'phoneNumber userType');
};

export const updateContact = async (id, updateData, updatedBy) => {
  const oldContact = await Contact.findById(id);
  if (!oldContact) return null;

  const newContact = await Contact.findByIdAndUpdate(id, updateData, { new: true });

  await ContactUpdateLog.create({
    contactId: id,
    updatedBy,
    beforeUpdate: oldContact.toObject(),
    afterUpdate: newContact.toObject(),
  });

  return newContact;
};

export const deleteContact = async (id) => {
  return await Contact.findByIdAndDelete(id);
};

export const searchContacts = async (search, filters = {}, user) => {
  function escapeRegex(text) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  const words = search ? search.split(/\s+/).map(word => escapeRegex(word)) : [];

  let query = {};
  if (words.length > 0) {
    query.$and = words.map(word => ({
      $or: [
        { name: { $regex: word, $options: "i" } },
        { phone: { $regex: word, $options: "i" } },
        { note: { $regex: word, $options: "i" } },
        { referenceName: { $regex: word, $options: "i" } }
      ]
    }));
  }

  const { type, branch } = filters;
  if (type && type.length > 0) query.type = { $in: type };
  if (branch && branch.length > 0) query.branchName = { $in: branch };

  if (user.userType !== USER_TYPES.ADMIN) {
    query.$and = query.$and || [];
    query.$and.push({
      $or: [
        { createdBy: user._id },
        { type: { $in: Object.values(CONTACT_TYPES).filter(ct => canUserAccessContactType(user, ct)) } }
      ]
    });
  }

  return await Contact.find(query).sort({ createdAt: -1 });
};

export const handleDuplicateCustomer = async (phone, branch, updateData) => {
  const existingCustomer = await Contact.findOne({
    phone,
    type: CONTACT_TYPES.CUSTOMER
  });

  if (existingCustomer) {
    if (existingCustomer.branch !== branch) {
      return await Contact.findByIdAndUpdate(
        existingCustomer._id,
        { ...updateData, branch },
        { new: true }
      );
    }
    return existingCustomer;
  }

  return null;
};


export const deleteContactService = async (id) => {
  return await Contact.findByIdAndDelete(id);
}