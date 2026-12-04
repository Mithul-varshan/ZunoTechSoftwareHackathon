import { Router } from 'express';
import { authenticateParticipant } from '../middleware/auth.js';
import { submissionUpload, validateUploadedFileMagic } from '../middleware/upload.js';
import {
  downloadOwnSubmissionFile,
  getParticipantDashboard,
  submitRoundWork,
} from '../controllers/participantController.js';

const router = Router();
router.use(authenticateParticipant);

router.get('/dashboard', getParticipantDashboard);
router.post(
  '/submissions/:roundNumber',
  submissionUpload,
  validateUploadedFileMagic,
  submitRoundWork
);
router.get('/submissions/:submissionId/download', downloadOwnSubmissionFile);

export default router;

