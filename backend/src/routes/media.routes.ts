import { Router } from 'express';
import { Request, Response, NextFunction } from 'express';
import { authenticate, requirePair } from '../middleware/auth';
import { mediaUpload, avatarUpload } from '../middleware/upload';
import { mediaService } from '../services/media.service';
import { sendSuccess, sendError } from '../utils/response';
import { uploadLimiter } from '../middleware/rateLimiter';

const router = Router();

router.use(authenticate);

router.post('/avatar', avatarUpload.single('avatar'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.file) { sendError(res, 'No file provided', 400); return; }
    const url = await mediaService.uploadAvatar(req.user!.userId, req.file);
    sendSuccess(res, { url });
  } catch (err) { next(err); }
});

router.use(requirePair);

router.post('/upload', uploadLimiter, mediaUpload.single('file'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.file) { sendError(res, 'No file provided', 400); return; }
    const media = await mediaService.uploadMedia(req.user!.pairId!, req.user!.userId, req.file);
    sendSuccess(res, media, 'File uploaded');
  } catch (err) { next(err); }
});

router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { type, cursor } = req.query;
    const media = await mediaService.getMedia(req.user!.pairId!, req.user!.userId, type as any, cursor as string);
    sendSuccess(res, media);
  } catch (err) { next(err); }
});

router.delete('/:mediaId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    await mediaService.deleteMedia(req.params.mediaId, req.user!.userId);
    sendSuccess(res, null, 'Deleted');
  } catch (err) { next(err); }
});

router.put('/:mediaId/favorite', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const media = await mediaService.toggleFavorite(req.params.mediaId, req.user!.userId);
    sendSuccess(res, media);
  } catch (err) { next(err); }
});

export default router;
