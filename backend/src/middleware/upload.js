import path from 'node:path';
import multer from 'multer';
import { AppError } from './errorHandler.js';

const PRESENTATION_EXTENSIONS = new Set(['.pdf', '.ppt', '.pptx']);
const SUPPORTING_EXTENSIONS = new Set(['.pdf', '.ppt', '.pptx', '.doc', '.docx', '.zip']);

const ALLOWED_MIMES = new Set([
  'application/pdf',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/zip',
  'application/x-zip-compressed',
  'application/octet-stream', // fallback when browser sends generic MIME for pptx/zip; verified via magic bytes below
]);

const MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024; // 20 MB

function hasValidMagicBytes(buffer, ext) {
  if (!buffer || buffer.length < 4) return false;
  const b0 = buffer[0];
  const b1 = buffer[1];
  const b2 = buffer[2];
  const b3 = buffer[3];

  if (ext === '.pdf') {
    return buffer.slice(0, 4).toString('ascii') === '%PDF';
  }
  if (ext === '.pptx' || ext === '.docx' || ext === '.zip') {
    // ZIP container signature PK\x03\x04 or PK\x05\x06
    return b0 === 0x50 && b1 === 0x4b && (b2 === 0x03 || b2 === 0x05) && (b3 === 0x04 || b3 === 0x06);
  }
  if (ext === '.ppt' || ext === '.doc') {
    // OLE2 Compound Document signature D0 CF 11 E0
    return b0 === 0xd0 && b1 === 0xcf && b2 === 0x11 && b3 === 0xe0;
  }
  return false;
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: 1,
  },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const roundNum = Number(req.params.roundNumber || req.body?.roundNumber || 1);
    const allowedSet = roundNum === 2 ? SUPPORTING_EXTENSIONS : PRESENTATION_EXTENSIONS;

    if (!allowedSet.has(ext)) {
      return cb(
        new AppError(
          `Unsupported file extension "${ext}". Allowed: ${Array.from(allowedSet).join(', ')}`,
          400
        )
      );
    }

    if (!ALLOWED_MIMES.has(file.mimetype)) {
      return cb(new AppError(`Unsupported file MIME type "${file.mimetype}".`, 400));
    }

    cb(null, true);
  },
});

export function validateUploadedFileMagic(req, res, next) {
  if (!req.file) return next();
  const ext = path.extname(req.file.originalname || '').toLowerCase();
  if (!hasValidMagicBytes(req.file.buffer, ext)) {
    return next(
      new AppError(
        `File content signature does not match extension "${ext}". Upload rejected for security.`,
        400
      )
    );
  }
  next();
}

export const submissionUpload = upload.single('file');

