import dotenv from 'dotenv';
dotenv.config();

const DEMO_KEY_ID = 'rzp_test_GoBeyondDemo2026';
const DEMO_KEY_SECRET = 'rzp_test_secret_GoBeyond2026';

const razorpayKeyId = process.env.RAZORPAY_KEY_ID || '';
const razorpayKeySecret = process.env.RAZORPAY_KEY_SECRET || '';

export const config = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  jwtSecret: process.env.JWT_SECRET || 'gobeyond_heritage_secret_key_2026_jwt_token',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  razorpayKeyId,
  razorpayKeySecret,
  isRazorpayConfigured: Boolean(
    razorpayKeyId &&
    razorpayKeySecret &&
    razorpayKeyId !== DEMO_KEY_ID &&
    razorpayKeySecret !== DEMO_KEY_SECRET &&
    (razorpayKeyId.startsWith('rzp_test_') || razorpayKeyId.startsWith('rzp_live_'))
  ),
  geminiApiKey: process.env.GEMINI_API_KEY || ''
};
