import 'dotenv/config';
import express from 'express';
import { createServer } from 'http';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';

import { env } from './config/env';
import { connectDatabase } from './config/database';
import { initializeSocket } from './socket';
import { startLetterDeliveryJob, stopLetterDeliveryJob } from './jobs/letterDelivery';
import { logger } from './utils/logger';
import { defaultLimiter } from './middleware/rateLimiter';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';

import authRoutes from './routes/auth.routes';
import pairRoutes from './routes/pair.routes';
import messageRoutes from './routes/message.routes';
import mediaRoutes from './routes/media.routes';
import letterRoutes from './routes/letter.routes';
import fridgeRoutes from './routes/fridge.routes';
import calendarRoutes from './routes/calendar.routes';
import wishlistRoutes from './routes/wishlist.routes';
import notesRoutes from './routes/notes.routes';
import callRoutes from './routes/call.routes';
import notificationRoutes from './routes/notification.routes';
import userRoutes from './routes/user.routes';

const app = express();
const httpServer = createServer(app);

// Security
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: env.CLIENT_URL, credentials: true }));

// Parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(compression());

// Logging
app.use(morgan('combined', { stream: { write: (msg) => logger.info(msg.trim()) } }));

// Rate limiting
app.use('/api', defaultLimiter);

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), version: '1.0.0' });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/pair', pairRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/media', mediaRoutes);
app.use('/api/letters', letterRoutes);
app.use('/api/fridge', fridgeRoutes);
app.use('/api/calendar', calendarRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/notes', notesRoutes);
app.use('/api/calls', callRoutes);
app.use('/api/notifications', notificationRoutes);

// 404 & Error handling
app.use(notFoundHandler);
app.use(errorHandler);

// Initialize Socket.IO
const io = initializeSocket(httpServer);

// Start server
async function bootstrap() {
  try {
    await connectDatabase();
    httpServer.listen(env.PORT, () => {
      logger.info(`🌙 Lunex API running on port ${env.PORT} [${env.NODE_ENV}]`);
    });
    startLetterDeliveryJob();
  } catch (err) {
    console.error('Failed to start server:', err);
    logger.error('Failed to start server', { error: err });
    process.exit(1);
  }
}

process.on('SIGTERM', async () => {
  logger.info('SIGTERM received. Graceful shutdown...');
  stopLetterDeliveryJob();
  httpServer.close(() => process.exit(0));
});

bootstrap();

export { app, io };
