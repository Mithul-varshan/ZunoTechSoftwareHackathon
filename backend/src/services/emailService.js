import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

let transporter = null;

function getTransporter() {
  if (!env.smtp.host || !env.smtp.user || !env.smtp.pass) {
    return null;
  }
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.secure,
      auth: {
        user: env.smtp.user,
        pass: env.smtp.pass,
      },
    });
  }
  return transporter;
}

export async function sendRegistrationConfirmationEmail({
  toEmail,
  leaderName,
  teamName,
  registrationCode,
  paymentId,
  amountInr,
}) {
  const mailer = getTransporter();
  const subject = `Registration Confirmed – ${registrationCode} | ZunoTech Innovation Challenge`;
  const text = [
    `Hello ${leaderName},`,
    '',
    `Your team "${teamName}" is officially confirmed for the ZunoTech Innovation Challenge hosted by ZunoTech Software Solutions.`,
    '',
    `Unique Registration ID: ${registrationCode}`,
    `Payment Reference: ${paymentId}`,
    `Amount Paid: INR ${amountInr}`,
    '',
    `You can now access the Participant Dashboard at ${env.publicUrl}/dashboard using your registered team leader email and password.`,
    '',
    'Best regards,',
    'ZunoTech Software Solutions',
  ].join('\n');

  if (!mailer) {
    console.info(
      `[email] SMTP not configured. Confirmation recorded for ${toEmail} (ID: ${registrationCode}).`
    );
    return { sent: false, reason: 'smtp_unconfigured' };
  }

  try {
    await mailer.sendMail({
      from: env.smtp.from,
      to: toEmail,
      subject,
      text,
    });
    return { sent: true };
  } catch (err) {
    console.error('[email] Failed to send confirmation email:', err.message);
    return { sent: false, reason: err.message };
  }
}

