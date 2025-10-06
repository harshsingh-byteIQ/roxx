import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
dotenv.config();
import bcrypt from 'bcryptjs';
import * as AuthService from '../services/authService.js';
import * as OTPService from '../services/otpService.js';
import { validatePhoneNumber, validateOTP, validateMPIN } from '../middleware/validation.js';
import ApiError from '../utils/apiError.js';
import ApiResponse from '../utils/apiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { HTTPSTATUS } from '../config/constants.js';

  
export const generateAccessToken = (userId, role) => {
  return jwt.sign({ userId, role }, process.env.JWT_SECRET, { expiresIn: process.env.ACCESS_TOKEN_EXPIRY });
};

export const generateRefreshToken = (userId, role) => {
  return jwt.sign({ userId, role }, process.env.JWT_REFRESH_SECRET, { expiresIn: process.env.REFRESH_TOKEN_EXPIRY });
};


export const requestOTP = [
  validatePhoneNumber,
  asyncHandler(async (req, res) => {
    const { phoneNumber } = req.body;
    
    const user = await AuthService.findUserByPhone(phoneNumber);
    console.log(user, "user");
    if (!user) {
      throw new ApiError(HTTPSTATUS.NOT_FOUND, 'Phone number not registered or user not authorized');
    }

    if (user.mpin && !(await bcrypt.compare('000000', user.mpin))) {
      throw new ApiError(HTTPSTATUS.BAD_REQUEST, 'User already exists. Please login using your MPIN.');
    }
    console.log("Generating OTP");
    const otp = OTPService.generateOTP();
    await OTPService.storeOTP(phoneNumber, otp);

    const otpResult = await OTPService.sendOTP(phoneNumber, otp);

    if (otpResult.success) {
      return res.status(HTTPSTATUS.OK).json(
        new ApiResponse(HTTPSTATUS.OK, null, 'OTP sent successfully')
      );
    } else {
      throw new ApiError(HTTPSTATUS.INTERNAL_SERVER_ERROR, 'Failed to send OTP');
    }
  })
];

export const verifyOTP = [
  validatePhoneNumber,
  validateOTP,
  asyncHandler(async (req, res) => {
    const { phoneNumber, otp } = req.body;

    const isValid = await OTPService.verifyOTP(phoneNumber, otp);

    if (!isValid) {
      throw new ApiError(HTTPSTATUS.BAD_REQUEST, 'Invalid OTP');
    }

    const user = await AuthService.findUserByPhone(phoneNumber);
    if (!user) {
      throw new ApiError(HTTPSTATUS.NOT_FOUND, 'Phone number not registered or user not authorized');
    }

    console.log(user.mpin, "user mpin");
    const isDefaultMPIN = await bcrypt.compare('000000', user.mpin);
    const secret = `${user.mpin}_${user.phoneNumber}_${process.env.JWT_SECRET}`;
    
    if (isDefaultMPIN) {
      const tempToken = jwt.sign(
        { phoneNumber, purpose: 'mpin_setup' },
        secret,
        { expiresIn: '10m' }
      );

      return res.status(HTTPSTATUS.OK).json(
        new ApiResponse(HTTPSTATUS.OK, {
          action: 'set_mpin',
          tempToken
        }, 'OTP verified successfully')
      );
    } else {
      const tempToken = jwt.sign(
        { phoneNumber, purpose: 'mpin_verify' },
        secret,
        { expiresIn: '10m' }
      );

      return res.status(HTTPSTATUS.OK).json(
        new ApiResponse(HTTPSTATUS.OK, {
          action: 'verify_mpin',
          tempToken
        }, 'OTP verified successfully')
      );
    }
  })
];

export const setMPIN = [
  validateMPIN,
  asyncHandler(async (req, res) => {
    const { mpin, tempToken } = req.body;

    let decoded;
    try {
      const payload = jwt.decode(tempToken);
      if (!payload || !payload.phoneNumber) {
        throw new ApiError(HTTPSTATUS.UNAUTHORIZED, 'Invalid token payload');
      }

      const user = await AuthService.findUserByPhone(payload.phoneNumber);
      if (!user) {
        throw new ApiError(HTTPSTATUS.NOT_FOUND, 'User not found');
      }
      const secret = `${user.mpin}_${user.phoneNumber}_${process.env.JWT_SECRET}`;

      decoded = jwt.verify(tempToken, secret);

      if (decoded.purpose !== 'mpin_setup') {
        throw new ApiError(HTTPSTATUS.UNAUTHORIZED, 'Invalid token purpose');
      }

      const isDefaultMPIN = await bcrypt.compare('000000', user.mpin);
      if (!isDefaultMPIN) {
        throw new ApiError(HTTPSTATUS.BAD_REQUEST, 'MPIN already set. Please login using your MPIN.');
      }
      
      user.mpin = mpin;
      await user.save();

      return res.status(HTTPSTATUS.OK).json(
        new ApiResponse(HTTPSTATUS.OK, {
          id: user._id,
          phoneNumber: user.phoneNumber,
          userType: user.userType
        }, 'MPIN set successfully')
      );
    } catch (error) {
      throw new ApiError(HTTPSTATUS.UNAUTHORIZED, 'Invalid or expired token');
    }
  })
];

export const verifyMPIN = [
  validateMPIN,
  asyncHandler(async (req, res) => {
    const { phoneNumber, mpin } = req.body;

    const user = await AuthService.findUserByPhone(phoneNumber);
    if (!user || !user.isActive) {
      throw new ApiError(HTTPSTATUS.NOT_FOUND, 'User not found or inactive');
    }

    const isMPINValid = await user.compareMPIN(mpin);
    if (!isMPINValid) {
      throw new ApiError(HTTPSTATUS.UNAUTHORIZED, 'Invalid MPIN');
    }

    const accessToken = generateAccessToken(user._id, user.userType);
    const refreshToken = generateRefreshToken(user._id, user.userType);
    

    await AuthService.saveRefreshToken(user._id, refreshToken);
    await AuthService.updateLastLogin(user._id);

    return res.status(HTTPSTATUS.OK).json(
      new ApiResponse(HTTPSTATUS.OK, {
        accessToken,
        user: {
          id: user._id,
          phoneNumber: user.phoneNumber,
          userType: user.userType
        }
      }, 'Login successful')
    );
  })
];

export const refreshAccessToken = asyncHandler(async (req, res) => {
  const { phoneNumber } = req.body;
  
  if (!phoneNumber) {
    throw new ApiError(HTTPSTATUS.BAD_REQUEST, 'Phone number required');
  }

  const user = await AuthService.findUserByPhone(phoneNumber);
  if (!user || !user.isActive) {
    throw new ApiError(HTTPSTATUS.UNAUTHORIZED, 'User not found or inactive');
  }

  if (!user.refreshToken) {
    throw new ApiError(HTTPSTATUS.UNAUTHORIZED, 'No active session. Please login again.');
  }

  const isValid = await AuthService.validateRefreshToken(user._id, user.refreshToken);
  
  if (!isValid) {
    await AuthService.clearRefreshToken(user._id);
    throw new ApiError(HTTPSTATUS.UNAUTHORIZED, 'Invalid refresh token');
  }

  try {
    const decoded = jwt.verify(user.refreshToken, process.env.JWT_REFRESH_SECRET);
    const currentTime = Math.floor(Date.now() / 1000);
    const timeUntilExpiry = decoded.exp - currentTime;
    
    let newRefreshToken = user.refreshToken;
    
    if (timeUntilExpiry < 24 * 60 * 60) {
      newRefreshToken = generateRefreshToken(user._id, user.userType);
    }

    const newAccessToken = generateAccessToken(user._id, user.userType);
    await AuthService.saveRefreshToken(user._id, newRefreshToken);

    return res.status(HTTPSTATUS.OK).json(
      new ApiResponse(HTTPSTATUS.OK, {
        accessToken: newAccessToken,
        user: {
          id: user._id,
          phoneNumber: user.phoneNumber,
          userType: user.userType
        }
      }, 'Token refreshed successfully')
    );

  } catch (error) {
    await AuthService.clearRefreshToken(user._id);
    
    if (error.name === 'TokenExpiredError') {
      throw new ApiError(HTTPSTATUS.UNAUTHORIZED, 'Session expired. Please login again.');
    } else {
      throw new ApiError(HTTPSTATUS.UNAUTHORIZED, 'Invalid session. Please login again.');
    }
  }
});

export const getRecentLogins = asyncHandler(async (req, res) => {
  const recentLogins = await AuthService.getRecentLogins();
  return res.status(HTTPSTATUS.OK).json(
    new ApiResponse(HTTPSTATUS.OK, recentLogins)
  );
});

export const logout = asyncHandler(async (req, res) => {
  await AuthService.clearRefreshToken(req.user._id);
  return res.status(HTTPSTATUS.OK).json(
    new ApiResponse(HTTPSTATUS.OK, null, 'Logged out successfully')
  );
});