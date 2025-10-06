import User from '../models/User.js';
import dotenv from 'dotenv';
dotenv.config();

export async function ensureAdminUser() {
  const phoneNumber = process.env.ADMIN_PHONE_NUMBER;
  const mpin = process.env.ADMIN_MPIN;
  const userType = process.env.ADMIN_USER_TYPE;
  const isActive = process.env.ADMIN_IS_ACTIVE === 'true';
  
  const existing = await User.findOne({ phoneNumber });
  if (!existing) {
  await User.create({ phoneNumber, mpin, userType, isActive });
    console.log('Admin user created');
  } else {
    console.log('Admin user already exists');
  }
}
