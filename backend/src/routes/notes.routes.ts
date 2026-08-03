import { Router, Request, Response, NextFunction } from 'express';
import { authenticate, requirePair } from '../middleware/auth';
import { sharedNoteService } from '../services/sharedNote.service';
import { sendSuccess } from '../utils/response';

const router = Router();
router.use(authenticate, requirePair);

router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const note = await sharedNoteService.getNote(req.user!.pairId!);
    sendSuccess(res, note);
  } catch (err) { next(err); }
});

router.put('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { delta, version } = req.body;
    const note = await sharedNoteService.updateNote(req.user!.pairId!, req.user!.userId, delta, version);
    sendSuccess(res, note);
  } catch (err) { next(err); }
});

export default router;
