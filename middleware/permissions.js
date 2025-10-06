import { USER_TYPES, CONTACT_TYPES } from '../config/constants.js';

export const canUserAccessContactType = (user, contactType) => {
  if (user.userType === USER_TYPES.ADMIN) return true;
  if (user.userType === USER_TYPES.MANAGER && contactType !== CONTACT_TYPES.PRIVATE) return true;
  if (user.userType === USER_TYPES.EMPLOYEE && contactType === CONTACT_TYPES.CUSTOMER) return true;
  if (user.userType === USER_TYPES.PRIVATE && contactType === CONTACT_TYPES.PRIVATE) return true;

  return false;
};   

export const canModifyContact = (req, res, next) => {
  try {
    const user = req.user;
    console.log(user, "user in canModifyContact");
    if (req.body.createdBy?.toString() === user._id.toString()) {
      return next();
    }
    if (user.userType === USER_TYPES.ADMIN) {
      return next();
    }
    return res.status(403).json({
      success: false,
      message: 'You do not have permission to modify this contact'
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error while checking permissions'
    });
  }
};

export const canDeleteContact = (req, res, next) => {
  try {
    const user = req.user;
    console.log(user, "user in canModifyContact");
    if (user.userType === USER_TYPES.ADMIN) {
      return next();
    }
    return res.status(403).json({
      success: false,
      message: 'You do not have permission to delete this contact'
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error while checking permissions'
    });
  }
};

export const canViewContact = (req, res, next) => {
  try {
    const user = req.user;
    console.log(user, "user in canViewContact");
    const { type } = req.body;

    if (user.userType === USER_TYPES.PRIVATE && req.body.createdBy?.toString() === user._id.toString()) {
      return next();
    }

    if (canUserAccessContactType(user, type)) {
      return next();
    }

    return res.status(403).json({
      success: false,
      message: 'You do not have permission to view this contact'
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error while checking permissions'
    });
  }
};


export const canCreateContactType = (req, res, next) => {
  const user = req.user;
  const { type } = req.body;

  if (canUserAccessContactType(user, type)) {
    return next();
  }

  return res.status(403).json({
    success: false,
    message: 'You do not have permission to create this type of contact'
  });
};



export const canViewContactUpdateLogs = (req, res, next) => {
  if (req.user?.userType !== USER_TYPES.ADMIN) {
    return res.status(403).json({
      success: false,
      message: "You do not have permission to view contact update logs"
    }
    );
  }
  next();
};