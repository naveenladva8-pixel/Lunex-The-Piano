import { Router, Request, Response, NextFunction } from 'express';
import { authenticate } from '../middleware/auth';
import { notificationService } from '../services/notification.service';
import { sendSuccess } from '../utils/response';

const router = Router();
router.use(authenticate);

router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { cursor } = req.query;
    const data = await notificationService.getNotifications(req.user!.userId, cursor as string);
    sendSuccess(res, data);
  } catch (err) { next(err); }
});

router.put('/read-all', async (req: Request, res: Response, next: NextFunction) => {
  try {
    await notificationService.markAllRead(req.user!.userId);
    sendSuccess(res, null, 'All notifications marked as read');
  } catch (err) { next(err); }
});

router.post('/fcm-token', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { token } = req.body;
    await notificationService.updateFcmToken(req.user!.userId, token);
    sendSuccess(res, null, 'FCM token updated');
  } catch (err) { next(err); }
});

export default router;
