import { withTransaction } from '../config/database.js';
import { env } from '../config/env.js';
import { verifyWebhookSignature } from '../services/razorpayService.js';
import { sendRegistrationConfirmationEmail } from '../services/emailService.js';
import { generateRegistrationCode } from '../utils/registrationId.js';

export async function handleRazorpayWebhook(req, res, next) {
  try {
    const signature = req.headers['x-razorpay-signature'];
    const eventId = req.headers['x-razorpay-event-id'] || null;

    if (!signature || !Buffer.isBuffer(req.body)) {
      return res.status(400).json({ message: 'Missing webhook signature or raw payload.' });
    }

    const valid = verifyWebhookSignature(req.body, String(signature));
    if (!valid) {
      return res.status(400).json({ message: 'Invalid Razorpay webhook signature.' });
    }

    const payload = JSON.parse(req.body.toString('utf8'));
    const event = payload.event;
    const paymentEntity = payload?.payload?.payment?.entity;
    const refundEntity = payload?.payload?.refund?.entity;

    if (event === 'payment.captured' || event === 'order.paid') {
      const orderId = paymentEntity?.order_id || payload?.payload?.order?.entity?.id;
      const paymentId = paymentEntity?.id;
      const method = paymentEntity?.method || null;
      const feePaise = Number(paymentEntity?.fee || 0);

      if (orderId && paymentId) {
        const confirmed = await withTransaction(async (conn) => {
          if (eventId) {
            const [dupEvent] = await conn.execute(
              'SELECT id FROM payments WHERE webhook_event_id = ? LIMIT 1',
              [eventId]
            );
            if (dupEvent.length) return null;
          }

          const [rows] = await conn.execute(
            `SELECT p.id AS pay_row_id, p.registration_id, r.payment_status, r.registration_code,
                    t.team_name, pr.full_name AS leader_name, pr.email AS leader_email
             FROM payments p
             INNER JOIN registrations r ON r.id = p.registration_id
             INNER JOIN teams t ON t.id = r.team_id
             INNER JOIN participants pr ON pr.id = t.leader_participant_id
             WHERE p.razorpay_order_id = ?
             LIMIT 1 FOR UPDATE`,
            [orderId]
          );

          if (!rows.length) return null;
          const row = rows[0];
          const wasPaid = row.payment_status === 'paid';
          const regCode = row.registration_code || generateRegistrationCode();

          await conn.execute(
            `UPDATE payments
             SET razorpay_payment_id = COALESCE(razorpay_payment_id, ?),
                 status = 'captured',
                 method = COALESCE(?, method),
                 gateway_fee_paise = CASE WHEN ? > 0 THEN ? ELSE gateway_fee_paise END,
                 webhook_event_id = COALESCE(?, webhook_event_id),
                 paid_at = COALESCE(paid_at, NOW())
             WHERE id = ?`,
            [paymentId, method, feePaise, feePaise, eventId, row.pay_row_id]
          );

          await conn.execute(
            `UPDATE registrations
             SET registration_code = COALESCE(registration_code, ?),
                 payment_status = 'paid',
                 stage_status = CASE WHEN stage_status = 'pending_payment' THEN 'registered' ELSE stage_status END,
                 confirmed_at = COALESCE(confirmed_at, NOW())
             WHERE id = ?`,
            [regCode, row.registration_id]
          );

          return wasPaid
            ? null
            : {
                leaderEmail: row.leader_email,
                leaderName: row.leader_name,
                teamName: row.team_name,
                registrationCode: regCode,
                paymentId,
              };
        });

        if (confirmed) {
          sendRegistrationConfirmationEmail({
            ...confirmed,
            amountInr: env.registrationFeeInr,
          }).catch(() => {});
        }
      }
    } else if (event === 'payment.failed') {
      const orderId = paymentEntity?.order_id;
      const reason = paymentEntity?.error_description || 'Payment failed';
      if (orderId) {
        await withTransaction(async (conn) => {
          const [rows] = await conn.execute(
            `SELECT p.id, p.registration_id, r.payment_status
             FROM payments p
             INNER JOIN registrations r ON r.id = p.registration_id
             WHERE p.razorpay_order_id = ?
             LIMIT 1 FOR UPDATE`,
            [orderId]
          );
          if (!rows.length || rows[0].payment_status === 'paid') return;

          await conn.execute(
            `UPDATE payments SET status = 'failed', failure_reason = ? WHERE id = ?`,
            [reason.slice(0, 480), rows[0].id]
          );
          await conn.execute(
            `UPDATE registrations SET payment_status = 'failed' WHERE id = ? AND payment_status = 'pending'`,
            [rows[0].registration_id]
          );
        });
      }
    } else if (event === 'refund.processed' || event === 'refund.created') {
      const paymentId = refundEntity?.payment_id || paymentEntity?.id;
      const refundAmount = Number(refundEntity?.amount || 0);
      if (paymentId) {
        await withTransaction(async (conn) => {
          const [rows] = await conn.execute(
            `SELECT id, registration_id FROM payments WHERE razorpay_payment_id = ? LIMIT 1 FOR UPDATE`,
            [paymentId]
          );
          if (!rows.length) return;

          await conn.execute(
            `UPDATE payments
             SET status = 'refunded', refund_amount_paise = ?, refunded_at = COALESCE(refunded_at, NOW())
             WHERE id = ?`,
            [refundAmount, rows[0].id]
          );
          await conn.execute(
            `UPDATE registrations SET payment_status = 'refunded' WHERE id = ?`,
            [rows[0].registration_id]
          );
        });
      }
    }

    res.json({ received: true });
  } catch (err) {
    next(err);
  }
}

