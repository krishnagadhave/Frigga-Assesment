import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';

import authRoutes from './routes/authRoutes.js';
import trailRoutes from './routes/trailRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';
import feedRoutes from './routes/feedRoutes.js';
import alertRoutes from './routes/alertRoutes.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: process.env.CLIENT_ORIGIN ? process.env.CLIENT_ORIGIN.split(',') : true,
      credentials: true,
    })
  );
  app.use(express.json({ limit: '1mb' }));

  if (process.env.NODE_ENV !== 'test') {
    app.use(morgan('dev'));
  }

  // Light rate limiting for auth endpoints to guard against brute-force attempts
  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: process.env.NODE_ENV === 'test' ? 500 : 60,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many authentication attempts. Please try again shortly.' },
  });

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'SAHYADRI X API',
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/auth', authLimiter, authRoutes);
  app.use('/api/trails', trailRoutes);
  app.use('/api/bookings', bookingRoutes);
  app.use('/api/feed', feedRoutes);
  app.use('/api/alerts', alertRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
