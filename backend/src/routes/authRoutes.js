import { Router } from 'express';
import { loginAdmin, loginParticipant } from '../controllers/authController.js';
import { authLimiter } from '../middleware/rateLimiter.js';

const router = Router();
router.post('/participant/login', authLimiter, loginParticipant);
router.post('/admin/login', authLimiter, loginAdmin);

export default router;

