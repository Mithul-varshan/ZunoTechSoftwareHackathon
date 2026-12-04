import { Router } from 'express';
import {
  createOrder,
  markPaymentFailed,
  verifyPayment,
} from '../controllers/registrationController.js';
import { paymentLimiter } from '../middleware/rateLimiter.js';

const router = Router();
router.post('/create-order', paymentLimiter, createOrder);
router.post('/verify-payment', paymentLimiter, verifyPayment);
router.post('/payment-failed', paymentLimiter, markPaymentFailed);

export default router;

