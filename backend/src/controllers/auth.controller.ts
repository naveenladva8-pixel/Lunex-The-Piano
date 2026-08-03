import { Request, Response, NextFunction } from 'express';
import { authService } from '../services/auth.service';
import { sendSuccess, sendCreated, sendError } from '../utils/response';
import { z } from 'zod';

const registerSchema = z.object({
  email: z.string().email(),
  username: z.string().min(3).max(20).regex(/^[a-z0-9_]+$/),
  displayName: z.string().min(2).max(40),
  password: z.string().min(8),
});

const loginSchema = z.object({
  email: z.string().email(),
  melodyNotes: z.array(z.string()).min(5).max(10),
});

const melodySchema = z.object({
  notes: z.array(z.string()).min(5).max(10),
});

export class AuthController {
  async register(req: Request, res: Response, next: NextFunction) {
    try {
      const body = registerSchema.parse(req.body);
      const result = await authService.register(body);
      sendCreated(res, result, 'Account created. Please verify your email.');
    } catch (err) {
      next(err);
    }
  }

  async verifyEmail(req: Request, res: Response, next: NextFunction) {
    try {
      const { token } = req.params;
      const result = await authService.verifyEmail(token);
      sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  }

  async setupMelodyInitial(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, password, notes } = req.body;
      const result = await authService.setupMelodyInitial(email, password, notes);
      sendSuccess(res, result, 'Melody created');
    } catch (err) {
      next(err);
    }
  }

  async setupMelody(req: Request, res: Response, next: NextFunction) {
    try {
      const { notes } = melodySchema.parse(req.body);
      const result = await authService.setupMelody(req.user!.userId, notes);
      sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  }

  async changeMelody(req: Request, res: Response, next: NextFunction) {
    try {
      const { currentNotes, newNotes } = req.body;
      const result = await authService.changeMelody(req.user!.userId, currentNotes, newNotes);
      sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  }

  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const body = loginSchema.parse(req.body);
      const result = await authService.login({
        ...body,
        deviceName: req.headers['x-device-name'] as string,
        deviceType: req.headers['x-device-type'] as string,
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
      });
      sendSuccess(res, result, 'Login successful');
    } catch (err) {
      next(err);
    }
  }

  async loginWithPassword(req: Request, res: Response, next: NextFunction) {
    try {
      const { identifier, password } = req.body;
      if (!identifier || !password) { sendError(res, 'Username/email and password are required', 400); return; }
      const result = await authService.loginWithPassword(identifier, password);
      sendSuccess(res, result, 'Login successful');
    } catch (err) {
      next(err);
    }
  }

  async refreshToken(req: Request, res: Response, next: NextFunction) {
    try {
      const { refreshToken } = req.body;
      if (!refreshToken) {
        sendError(res, 'Refresh token required', 400);
        return;
      }
      const result = await authService.refreshToken(refreshToken);
      sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  }

  async logout(req: Request, res: Response, next: NextFunction) {
    try {
      await authService.logout(req.user!.sessionId!);
      sendSuccess(res, null, 'Logged out successfully');
    } catch (err) {
      next(err);
    }
  }

  async forgotPassword(req: Request, res: Response, next: NextFunction) {
    try {
      const { email } = req.body;
      const result = await authService.forgotPassword(email);
      sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  }

  async resetMelody(req: Request, res: Response, next: NextFunction) {
    try {
      const { token, newNotes } = req.body;
      const result = await authService.resetMelody(token, newNotes);
      sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  }

  async getSessions(req: Request, res: Response, next: NextFunction) {
    try {
      const sessions = await authService.getSessions(req.user!.userId);
      sendSuccess(res, sessions);
    } catch (err) {
      next(err);
    }
  }

  async revokeSession(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.revokeSession(req.user!.userId, req.params.sessionId);
      sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  }
}

export const authController = new AuthController();
