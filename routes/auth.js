import express from 'express';
import {
  requestOTP,
  verifyOTP,
  setMPIN,
  verifyMPIN,
  getRecentLogins,
  logout,
  refreshAccessToken
} from '../controllers/authController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.post('/request-otp', requestOTP);
router.post('/verify-otp', verifyOTP);
router.post('/set-mpin', setMPIN);
router.post('/verify-mpin', verifyMPIN);

router.get('/recent-logins', authenticateToken, getRecentLogins);
router.post('/logout', authenticateToken, logout);
router.post('/refresh-token', authenticateToken, refreshAccessToken);

export default router;