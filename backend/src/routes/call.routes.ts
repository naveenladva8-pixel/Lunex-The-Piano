import { Router, Request, Response, NextFunction } from 'express';
import { authenticate, requirePair } from '../middleware/auth';
import { callService } from '../services/call.service';
import { sendSuccess } from '../utils/response';

const router = Router();
router.use(authenticate, requirePair);

router.post('/initiate', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { type } = req.body;
    const call = await callService.initiateCall(req.user!.pairId!, req.user!.userId, type);
    sendSuccess(res, call, 'Call initiated', 201);
  } catch (err) { next(err); }
});

router.put('/:callId/status', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { status } = req.body;
    const call = await callService.updateCallStatus(req.params.callId, req.user!.userId, status);
    sendSuccess(res, call);
  } catch (err) { next(err); }
});

router.get('/history', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const history = await callService.getCallHistory(req.user!.pairId!, req.user!.userId);
    sendSuccess(res, history);
  } catch (err) { next(err); }
});

export default router;
