import { Router } from 'express';
import { pairController } from '../controllers/pair.controller';
import { authenticate, requirePair } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/code', pairController.getMyPairCode.bind(pairController));
router.post('/code/regenerate', pairController.regeneratePairCode.bind(pairController));
router.post('/request', pairController.sendPairRequest.bind(pairController));
router.get('/requests', pairController.getPendingRequests.bind(pairController));
router.post('/requests/:pairId/respond', pairController.respondToPairRequest.bind(pairController));
router.get('/active', pairController.getActivePair.bind(pairController));

router.use(requirePair);
router.put('/relationship-name', pairController.updateRelationshipName.bind(pairController));
router.post('/end', pairController.endRelationship.bind(pairController));

export default router;
