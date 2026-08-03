import rateLimit from 'express-rate-limit';
import { env } from '../config/env';
import { sendError } from '../utils/response';
import { Request, Response } from 'express';

export const defaultLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req: Request, res: Response) => {
    sendError(res, 'Too many requests, please try again later.', 429, 'RATE_LIMIT');
  },
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  handler: (_req: Request, res: Response) => {
    sendError(res, 'Too many authentication attempts. Please try again in 15 minutes.', 429, 'AUTH_RATE_LIMIT');
  },
});

// Piano melody login — users may mis-play several times naturally
export const loginLimiter = rateLimit({
  windowMs: 30 * 60 * 1000,
  max: 50,
  handler: (_req: Request, res: Response) => {
    sendError(res, 'Too many login attempts. Please try again in 30 minutes.', 429, 'LOGIN_RATE_LIMIT');
  },
});

export const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 100,
  handler: (_req: Request, res: Response) => {
    sendError(res, 'Upload limit exceeded. Please try again later.', 429, 'UPLOAD_RATE_LIMIT');
  },
});
