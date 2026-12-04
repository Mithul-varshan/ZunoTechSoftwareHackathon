import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { env } from '../config/env.js';

let s3Client = null;

function getS3Client() {
  if (!s3Client) {
    s3Client = new S3Client({
      region: env.storage.s3Region,
      ...(env.storage.s3Endpoint ? { endpoint: env.storage.s3Endpoint } : {}),
      credentials: {
        accessKeyId: env.storage.s3AccessKeyId,
        secretAccessKey: env.storage.s3SecretAccessKey,
      },
    });
  }
  return s3Client;
}

function sanitizeFilename(name) {
  return path.basename(name || 'submission').replace(/[^a-zA-Z0-9._-]/g, '_');
}

function resolveLocalPath(fileKey) {
  const baseDir = path.resolve(env.storage.localUploadDir);
  const target = path.resolve(baseDir, fileKey);
  if (!target.startsWith(baseDir + path.sep) && target !== baseDir) {
    throw new Error('Invalid storage file key.');
  }
  return target;
}

export async function uploadSubmissionFile({ registrationId, roundNumber, file }) {
  const ext = path.extname(file.originalname || '').toLowerCase();
  const safeName = sanitizeFilename(path.basename(file.originalname || 'file', ext));
  const uniqueSuffix = crypto.randomBytes(8).toString('hex');
  const fileKey = `submissions/reg_${registrationId}/round_${roundNumber}/${Date.now()}_${uniqueSuffix}_${safeName}${ext}`;

  if (env.storage.driver === 's3') {
    const client = getS3Client();
    await client.send(
      new PutObjectCommand({
        Bucket: env.storage.s3Bucket,
        Key: fileKey,
        Body: file.buffer,
        ContentType: file.mimetype,
        ServerSideEncryption: 'AES256',
      })
    );
    return {
      fileKey,
      storageDriver: 's3',
    };
  }

  const targetPath = resolveLocalPath(fileKey);
  await fs.mkdir(path.dirname(targetPath), { recursive: true });
  await fs.writeFile(targetPath, file.buffer);
  return {
    fileKey,
    storageDriver: 'local',
  };
}

export async function getSubmissionDownload({ fileKey, storageDriver, originalName, mimeType }) {
  if (!fileKey) return null;

  if (storageDriver === 's3') {
    const client = getS3Client();
    const command = new GetObjectCommand({
      Bucket: env.storage.s3Bucket,
      Key: fileKey,
      ResponseContentDisposition: `attachment; filename="${sanitizeFilename(originalName)}"`,
    });
    const signedUrl = await getSignedUrl(client, command, { expiresIn: 300 });
    return { mode: 'redirect', url: signedUrl };
  }

  const targetPath = resolveLocalPath(fileKey);
  const buffer = await fs.readFile(targetPath);
  return {
    mode: 'buffer',
    buffer,
    filename: sanitizeFilename(originalName),
    mimeType: mimeType || 'application/octet-stream',
  };
}

export async function deleteSubmissionFile({ fileKey, storageDriver }) {
  if (!fileKey) return;
  try {
    if (storageDriver === 's3') {
      const client = getS3Client();
      await client.send(
        new DeleteObjectCommand({
          Bucket: env.storage.s3Bucket,
          Key: fileKey,
        })
      );
      return;
    }
    const targetPath = resolveLocalPath(fileKey);
    await fs.unlink(targetPath).catch(() => {});
  } catch (err) {
    console.warn('[storage] Non-fatal cleanup failure:', err.message);
  }
}

