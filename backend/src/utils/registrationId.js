import crypto from 'node:crypto';

export function generateRegistrationCode() {
  const year = new Date().getUTCFullYear();
  const token = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `ZTIC-${year}-${token}`;
}

