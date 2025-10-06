import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import { connectRedis } from './config/redis.js';
import { rateLimiter } from './middleware/rateLimit.js';
import authRoutes from './routes/auth.js';
import errorHandler from './utils/errorHandler.js';
import connectDB from './config/database.js';
import { ensureAdminUser } from './utils/ensureAdminUser.js';

const app = express();

app.use(express.json());
app.use(rateLimiter);

app.use('/api/auth', authRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

app.use(errorHandler);

app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  next();
});

connectDB();
connectRedis();
ensureAdminUser();

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

export default app;