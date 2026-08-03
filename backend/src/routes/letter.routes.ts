import { Router, Request, Response, NextFunction } from 'express';
import { authenticate, requirePair } from '../middleware/auth';
import { letterService } from '../services/letter.service';
import { sendSuccess } from '../utils/response';

const router = Router();
router.use(authenticate, requirePair);

router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const letters = await letterService.getLetters(req.user!.pairId!, req.user!.userId);
    sendSuccess(res, letters);
  } catch (err) { next(err); }
});

router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const letter = await letterService.createLetter(req.user!.pairId!, req.user!.userId, req.body);
    sendSuccess(res, letter, 'Letter sent', 201);
  } catch (err) { next(err); }
});

router.get('/:letterId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const letter = await letterService.getLetter(req.params.letterId, req.user!.userId);
    sendSuccess(res, letter);
  } catch (err) { next(err); }
});

router.delete('/:letterId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    await letterService.deleteLetter(req.params.letterId, req.user!.userId);
    sendSuccess(res, null, 'Deleted');
  } catch (err) { next(err); }
});

export default router;
