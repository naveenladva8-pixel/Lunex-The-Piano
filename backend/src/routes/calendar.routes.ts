import { Router, Request, Response, NextFunction } from 'express';
import { authenticate, requirePair } from '../middleware/auth';
import { calendarService } from '../services/calendar.service';
import { sendSuccess } from '../utils/response';

const router = Router();
router.use(authenticate, requirePair);

router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { year, month } = req.query;
    const events = await calendarService.getEvents(req.user!.pairId!, req.user!.userId, Number(year), Number(month));
    sendSuccess(res, events);
  } catch (err) { next(err); }
});

router.get('/upcoming', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const events = await calendarService.getUpcomingEvents(req.user!.pairId!);
    sendSuccess(res, events);
  } catch (err) { next(err); }
});

router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const event = await calendarService.createEvent(req.user!.pairId!, req.user!.userId, req.body);
    sendSuccess(res, event, 'Event created', 201);
  } catch (err) { next(err); }
});

router.put('/:eventId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const event = await calendarService.updateEvent(req.params.eventId, req.user!.userId, req.body);
    sendSuccess(res, event);
  } catch (err) { next(err); }
});

router.delete('/:eventId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    await calendarService.deleteEvent(req.params.eventId, req.user!.userId);
    sendSuccess(res, null, 'Deleted');
  } catch (err) { next(err); }
});

export default router;
