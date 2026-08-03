import { Router } from 'express';
import { authController } from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth';
import { authLimiter, loginLimiter } from '../middleware/rateLimiter';

const router = Router();

router.post('/register', authLimiter, authController.register.bind(authController));
router.get('/verify-email/:token', authController.verifyEmail.bind(authController));
router.post('/login', loginLimiter, authController.login.bind(authController));
router.post('/login/password', authLimiter, authController.loginWithPassword.bind(authController));
router.post('/refresh', authController.refreshToken.bind(authController));
router.post('/forgot-password', authLimiter, authController.forgotPassword.bind(authController));
router.post('/reset-melody', authController.resetMelody.bind(authController));
router.post('/melody/setup-initial', authController.setupMelodyInitial.bind(authController));

router.use(authenticate);
router.post('/melody/setup', authController.setupMelody.bind(authController));
router.put('/melody/change', authController.changeMelody.bind(authController));
router.post('/logout', authController.logout.bind(authController));
router.get('/sessions', authController.getSessions.bind(authController));
router.delete('/sessions/:sessionId', authController.revokeSession.bind(authController));

export default router;
