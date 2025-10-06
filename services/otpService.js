import { redisClient } from '../config/redis.js';
import { OTP_CONFIG } from '../config/constants.js';
import crypto from 'crypto';
import axios from 'axios';


export const generateOTP = (length = 6) => {
  const digits = '0123456789';
  let otp = '';
  for (let i = 0; i < length; i++) {
    const randIndex = crypto.randomInt(0, digits.length);
    otp += digits[randIndex];
  }
  return otp;
}

export const sendOTP = async (phoneNumber, otp, countryCode = '91', userName = '') => {
const templateId = countryCode === '91'
  ? process.env.MSG91_TEMPLATE_ID_FOR_INDIA
  : process.env.MSG91_TEMPLATE_ID_FOR_OTHER_COUNTRIES;
const payload = {
  template_id: templateId,
  short_url: '1',
  recipients: [
    {
      mobiles: `${countryCode}${phoneNumber}`,
      var1: userName,
      var2: otp
    }
  ]
};

try {
  const response = await axios.post(process.env.MSG91_BASE_URL, payload, {
    headers: {
      authkey: process.env.MSG91_AUTH_KEY,
      accept: 'application/json',
      'content-type': 'application/json',
    }
  });
  if (response.data.type !== 'success') {
    console.error('MSG91 error:', response.data);
    return { success: false, error: response.data };
  }
  return { success: true, data: response.data };
} catch (err) {
  console.error('MSG91 send error:', err.response?.data || err.message);
  return { success: false, error: err.response?.data || err.message };
}
};

export const verifyOTP = async (phoneNumber, otp) => {
  const storedOTP = await redisClient.get(`otp:${phoneNumber}`);
  console.log(storedOTP, "storedOTP");
  return storedOTP === otp;
};

export const storeOTP = async (phoneNumber, otp, expiresIn = OTP_CONFIG.EXPIRY) => {
  await redisClient.set(`otp:${phoneNumber}`, otp, 'EX', expiresIn);
};
