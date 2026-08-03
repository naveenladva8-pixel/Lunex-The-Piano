import { Router, Request, Response, NextFunction } from 'express';
import { authenticate, requirePair } from '../middleware/auth';
import { wishlistService } from '../services/wishlist.service';
import { sendSuccess } from '../utils/response';

const router = Router();
router.use(authenticate, requirePair);

router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const items = await wishlistService.getItems(req.user!.pairId!, req.user!.userId);
    sendSuccess(res, items);
  } catch (err) { next(err); }
});

router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const item = await wishlistService.createItem(req.user!.pairId!, req.user!.userId, req.body);
    sendSuccess(res, item, 'Item added', 201);
  } catch (err) { next(err); }
});

router.put('/:itemId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const item = await wishlistService.updateItem(req.params.itemId, req.user!.userId, req.body);
    sendSuccess(res, item);
  } catch (err) { next(err); }
});

router.put('/:itemId/purchase', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const item = await wishlistService.markPurchased(req.params.itemId, req.user!.userId);
    sendSuccess(res, item);
  } catch (err) { next(err); }
});

router.delete('/:itemId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    await wishlistService.deleteItem(req.params.itemId, req.user!.userId);
    sendSuccess(res, null, 'Deleted');
  } catch (err) { next(err); }
});

export default router;
