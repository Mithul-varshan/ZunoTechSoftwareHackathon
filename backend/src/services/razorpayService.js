import crypto from 'node:crypto';
import Razorpay from 'razorpay';
import { env } from '../config/env.js';
import { AppError } from '../middleware/errorHandler.js';

let razorpayInstance = null;

export function getRazorpayClient() {
  if (!env.razorpay.keyId || !env.razorpay.keySecret) {
    throw new AppError(
      'Razorpay API credentials are not configured on the server.',
      503
    );
  }
  if (!razorpayInstance) {
    razorpayInstance = new Razorpay({
      key_id: env.razorpay.keyId,
      key_secret: env.razorpay.keySecret,
    });
  }
  return razorpayInstance;
}

export async function createRazorpayOrder({ amountPaise, receipt, notes = {} }) {
  const client = getRazorpayClient();
  return client.orders.create({
    amount: amountPaise,
    currency: 'INR',
    receipt,
    notes,
  });
}

function timingSafeHexCompare(expectedHex, receivedHex) {
  if (!expectedHex || !receivedHex || typeof receivedHex !== 'string') return false;
  const a = Buffer.from(expectedHex, 'utf8');
  const b = Buffer.from(receivedHex.trim(), 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function verifyPaymentSignature({ orderId, paymentId, signature }) {
  if (!env.razorpay.keySecret) {
    throw new AppError('Razorpay secret key is not configured.', 503);
  }
  const payload = `${orderId}|${paymentId}`;
  const expectedSignature = crypto
    .createHmac('sha256', env.razorpay.keySecret)
    .update(payload)
    .digest('hex');

  return timingSafeHexCompare(expectedSignature, signature);
}

export function verifyWebhookSignature(rawBodyBuffer, receivedSignature) {
  if (!env.razorpay.webhookSecret) {
    throw new AppError('Razorpay webhook secret is not configured.', 503);
  }
  const expectedSignature = crypto
    .createHmac('sha256', env.razorpay.webhookSecret)
    .update(rawBodyBuffer)
    .digest('hex');

  return timingSafeHexCompare(expectedSignature, receivedSignature);
}

