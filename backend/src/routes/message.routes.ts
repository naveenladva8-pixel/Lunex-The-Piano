import { Router } from 'express';
import { messageController } from '../controllers/message.controller';
import { authenticate, requirePair } from '../middleware/auth';

const router = Router();

router.use(authenticate, requirePair);

router.get('/', messageController.getMessages.bind(messageController));
router.get('/pinned', messageController.getPinnedMessages.bind(messageController));
router.get('/search', messageController.searchMessages.bind(messageController));
router.put('/read', messageController.markAsRead.bind(messageController));
router.put('/:messageId', messageController.editMessage.bind(messageController));
router.delete('/:messageId', messageController.deleteMessage.bind(messageController));
router.put('/:messageId/pin', messageController.pinMessage.bind(messageController));
router.post('/:messageId/react', messageController.reactToMessage.bind(messageController));

export default router;
