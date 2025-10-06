import User from '../models/User.js';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
dotenv.config();
export const createUser = async (phoneNumber, mpin = '000000', userType) => {
  const user = new User({
    phoneNumber,
    mpin,
    userType
  });
  
  return await user.save();
};

export const findUserById = async (userId) => {
  return await User.findById(userId);
};

export const findUserByPhone = async (phoneNumber) => {
  return await User.findOne({ phoneNumber, isActive: true });
};

export const updateLastLogin = async (userId) => {
  return await User.findByIdAndUpdate(
    userId, 
    { lastLogin: new Date() }, 
    { new: true }
  );
};

export const getRecentLogins = async (limit = 5) => {
  return await User.find({ isActive: true })
    .sort({ lastLogin: -1 })
    .limit(limit)
    .select('phoneNumber lastLogin');
};

export const saveRefreshToken = async (userId, refreshToken) => {
  const user = await User.findById(userId);
  if (!user) throw new Error('User not found');
  user.refreshToken = refreshToken;
  user.lastTokenRefresh = new Date();
  await user.save();
}; 

export const validateRefreshToken = async (userId, refreshToken) => {
  try {
    console.log('coming refresh token validation', userId, refreshToken);
    const user = await User.findById(userId);
    console.log(user.refreshToken, "user in validateRefreshToken");
    if (!user || !user.refreshToken) return false;
  
    if (user.refreshToken !== refreshToken) return false;
    
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    console.log(decoded, "decoded in validateRefreshToken");
    return decoded.userId === userId.toString();
  } catch (error) {
    return false;
  }
};

export const clearRefreshToken = async (userId) => {
  const user = await User.findById(userId);
  if (user) {
    user.refreshToken = null;
    await user.save();
  }
};

export const findByPhoneAndDelete = async (phoneNumber) => {
  return await User.findOneAndDelete({ phoneNumber });
}