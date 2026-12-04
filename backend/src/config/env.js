import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const backendRoot = path.resolve(__dirname, '../..');

dotenv.config({ path: path.join(backendRoot, '.env') });

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 5000),
  appOrigin: process.env.APP_ORIGIN || 'http://localhost:5173',
  publicUrl: process.env.PUBLIC_URL || 'https://hackathon.zunotechsoftware.com',

  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'zunotech_hackathon',
    ssl: process.env.DB_SSL === 'true' || Number(process.env.DB_PORT) === 4000,
    sslRejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false',
  },

  jwt: {
    adminSecret: process.env.JWT_ADMIN_SECRET || 'dev-admin-secret-change-in-production-min-32',
    participantSecret:
      process.env.JWT_PARTICIPANT_SECRET || 'dev-participant-secret-change-in-production-min-32',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },

  adminSeed: {
    email: process.env.ADMIN_EMAIL || 'admin@zunotechsoftware.com',
    password: process.env.ADMIN_PASSWORD || 'ChangeMeStrong!2026',
    name: process.env.ADMIN_NAME || 'ZunoTech Event Admin',
  },

  razorpay: {
    keyId: process.env.RAZORPAY_KEY_ID || '',
    keySecret: process.env.RAZORPAY_KEY_SECRET || '',
    webhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET || '',
  },

  registrationFeeInr: Number(process.env.REGISTRATION_FEE_INR || 500),
  get registrationFeePaise() {
    return this.registrationFeeInr * 100;
  },

  storage: {
    driver: process.env.STORAGE_DRIVER || 'local',
    localUploadDir: path.resolve(
      backendRoot,
      process.env.LOCAL_UPLOAD_DIR || './private_uploads'
    ),
    s3Bucket: process.env.S3_BUCKET || '',
    s3Region: process.env.S3_REGION || 'ap-south-1',
    s3Endpoint: process.env.S3_ENDPOINT || '',
    s3AccessKeyId: process.env.S3_ACCESS_KEY_ID || '',
    s3SecretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '',
  },

  smtp: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from:
      process.env.SMTP_FROM ||
      '"ZunoTech Innovation Challenge" <noreply@zunotechsoftware.com>',
  },
};

