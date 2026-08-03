import { Router, Request, Response, NextFunction } from 'express';
import { authenticate } from '../middleware/auth';
import { prisma } from '../config/database';
import { sendSuccess, sendError } from '../utils/response';
import { uploadAvatar } from '../services/media.service';
import { avatarUpload } from '../middleware/upload';

const router = Router();
router.use(authenticate);

router.get('/me', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.userId },
      select: {
        id: true, email: true, username: true, displayName: true,
        avatarUrl: true, bio: true, isEmailVerified: true,
        isOnline: true, lastSeen: true, createdAt: true,
        settings: true,
        melodyPassword: { select: { noteCount: true, createdAt: true } },
      },
    });
    if (!user) { sendError(res, 'User not found', 404); return; }
    sendSuccess(res, user);
  } catch (err) { next(err); }
});

// PATCH /users/profile — update display name and bio
router.patch('/profile', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { displayName, bio } = req.body;
    const user = await prisma.user.update({
      where: { id: req.user!.userId },
      data: {
        ...(displayName !== undefined && { displayName }),
        ...(bio !== undefined && { bio }),
      },
      select: { id: true, displayName: true, bio: true, avatarUrl: true },
    });
    sendSuccess(res, user);
  } catch (err) { next(err); }
});

// POST /users/avatar — upload avatar image
router.post('/avatar', avatarUpload.single('avatar'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.file) { sendError(res, 'No file provided', 400); return; }
    const avatarUrl = await uploadAvatar(req.user!.userId, req.file);
    sendSuccess(res, { avatarUrl });
  } catch (err) { next(err); }
});

// PATCH /users/settings — update user settings (chatWallpaper, pianoTheme, etc.)
router.patch('/settings', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const settings = await prisma.userSettings.upsert({
      where: { userId: req.user!.userId },
      update: req.body,
      create: { userId: req.user!.userId, ...req.body },
    });
    sendSuccess(res, settings);
  } catch (err) { next(err); }
});

// GET /users/storage — get storage usage breakdown
router.get('/storage', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.userId;

    const [images, videos, audio, documents] = await Promise.all([
      prisma.media.aggregate({
        where: { uploadedById: userId, type: 'IMAGE' },
        _sum: { sizeBytes: true },
      }),
      prisma.media.aggregate({
        where: { uploadedById: userId, type: 'VIDEO' },
        _sum: { sizeBytes: true },
      }),
      prisma.media.aggregate({
        where: { uploadedById: userId, type: 'VOICE_NOTE' },
        _sum: { sizeBytes: true },
      }),
      prisma.media.aggregate({
        where: { uploadedById: userId, type: 'DOCUMENT' },
        _sum: { sizeBytes: true },
      }),
    ]);

    const imageBytes = images._sum.sizeBytes || 0;
    const videoBytes = videos._sum.sizeBytes || 0;
    const audioBytes = audio._sum.sizeBytes || 0;
    const docBytes = documents._sum.sizeBytes || 0;

    sendSuccess(res, {
      totalBytes: imageBytes + videoBytes + audioBytes + docBytes,
      images: imageBytes,
      videos: videoBytes,
      audio: audioBytes,
      documents: docBytes,
    });
  } catch (err) { next(err); }
});

// Legacy PUT routes for backwards compat
router.put('/me', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { displayName, bio } = req.body;
    const user = await prisma.user.update({
      where: { id: req.user!.userId },
      data: { displayName, bio },
      select: { id: true, displayName: true, bio: true, avatarUrl: true },
    });
    sendSuccess(res, user);
  } catch (err) { next(err); }
});

router.put('/settings', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const settings = await prisma.userSettings.upsert({
      where: { userId: req.user!.userId },
      update: req.body,
      create: { userId: req.user!.userId, ...req.body },
    });
    sendSuccess(res, settings);
  } catch (err) { next(err); }
});

export default router;
