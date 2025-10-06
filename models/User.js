import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { USER_TYPES } from '../config/constants.js';

const userSchema = new mongoose.Schema({
  phoneNumber: {
    type: String,
    required: true,
    unique: true
  },
  mpin: {
    type: String,
    required: true,
    default: '000000'
  },
  refreshToken: {
    type: String,
    default: null
  },
  userType: {
    type: String,
    enum: Object.values(USER_TYPES),
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

userSchema.pre('save', async function(next) {
  if (!this.isModified('mpin')) return next();
  this.mpin = await bcrypt.hash(this.mpin, 12);
  next();
});

userSchema.methods.compareMPIN = async function(candidateMPIN) {
  return await bcrypt.compare(candidateMPIN, this.mpin);
};

export default mongoose.model('User', userSchema);