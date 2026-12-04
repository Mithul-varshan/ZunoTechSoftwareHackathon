import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { env } from '../src/config/env.js';
import {
  verifyPaymentSignature,
  verifyWebhookSignature,
} from '../src/services/razorpayService.js';
import { generateRegistrationCode } from '../src/utils/registrationId.js';

test('verifyPaymentSignature accepts valid HMAC-SHA256 and rejects tampered signatures', () => {
  const prevSecret = env.razorpay.keySecret;
  env.razorpay.keySecret = 'test_rzp_secret_123456';

  try {
    const orderId = 'order_Test12345';
    const paymentId = 'pay_Test98765';
    const validSig = crypto
      .createHmac('sha256', env.razorpay.keySecret)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    assert.equal(verifyPaymentSignature({ orderId, paymentId, signature: validSig }), true);
    assert.equal(
      verifyPaymentSignature({ orderId, paymentId: 'pay_Tampered', signature: validSig }),
      false
    );
    assert.equal(
      verifyPaymentSignature({ orderId, paymentId, signature: 'bad_sig' }),
      false
    );
  } finally {
    env.razorpay.keySecret = prevSecret;
  }
});

test('verifyWebhookSignature validates raw payload HMAC-SHA256', () => {
  const prevSecret = env.razorpay.webhookSecret;
  env.razorpay.webhookSecret = 'test_webhook_secret_xyz';

  try {
    const raw = Buffer.from(JSON.stringify({ event: 'payment.captured', payload: {} }), 'utf8');
    const validSig = crypto
      .createHmac('sha256', env.razorpay.webhookSecret)
      .update(raw)
      .digest('hex');

    assert.equal(verifyWebhookSignature(raw, validSig), true);
    assert.equal(verifyWebhookSignature(Buffer.from('{"event":"tampered"}'), validSig), false);
    assert.equal(verifyWebhookSignature(raw, 'invalid'), false);
  } finally {
    env.razorpay.webhookSecret = prevSecret;
  }
});

test('generateRegistrationCode produces unique ZTIC-YYYY-XXXXXX codes', () => {
  const codeA = generateRegistrationCode();
  const codeB = generateRegistrationCode();
  assert.match(codeA, /^ZTIC-\d{4}-[0-9A-F]{6}$/);
  assert.notEqual(codeA, codeB);
});

