import { Router, Request, Response, NextFunction } from 'express';
import { authenticate, requirePair } from '../middleware/auth';
import { fridgeService } from '../services/fridge.service';
import { sendSuccess } from '../utils/response';

const router = Router();
router.use(authenticate, requirePair);

router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const notes = await fridgeService.getNotes(req.user!.pairId!, req.user!.userId);
    sendSuccess(res, notes);
  } catch (err) { next(err); }
});

router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const note = await fridgeService.createNote(req.user!.pairId!, req.user!.userId, req.body);
    sendSuccess(res, note, 'Note created', 201);
  } catch (err) { next(err); }
});

router.put('/:noteId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const note = await fridgeService.updateNote(req.params.noteId, req.user!.userId, req.body);
    sendSuccess(res, note);
  } catch (err) { next(err); }
});

router.delete('/:noteId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    await fridgeService.deleteNote(req.params.noteId);
    sendSuccess(res, null, 'Deleted');
  } catch (err) { next(err); }
});

export default router;
