import CallLog from '../models/CallLog.js';

export const createCallLog = async (callData) => {
  const callLog = new CallLog(callData);
  return await callLog.save();
};

export const getCallLogsByUser = async (userId, page = 1, limit = 20) => {
  const callLogs = await CallLog.find({ caller: userId })
    .populate('contact', 'name phone type')
    .skip((page - 1) * limit)
    .limit(limit)
    .sort({ callDate: -1 });
  
  const total = await CallLog.countDocuments({ caller: userId });
  
  return {
    callLogs,
    total,
    page,
    pages: Math.ceil(total / limit)
  };
};

export const getCallLogsByContact = async (contactId, page = 1, limit = 20) => {
  const callLogs = await CallLog.find({ contact: contactId })
    .populate('caller', 'phoneNumber')
    .skip((page - 1) * limit)
    .limit(limit)
    .sort({ callDate: -1 });
  
  const total = await CallLog.countDocuments({ contact: contactId });
  
  return {
    callLogs,
    total,
    page,
    pages: Math.ceil(total / limit)
  };
};