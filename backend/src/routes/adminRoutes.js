import { Router } from 'express';
import { authenticateAdmin } from '../middleware/auth.js';
import {
  createAnnouncementAdmin,
  createExpenseAdmin,
  createPrizeAdmin,
  deleteAnnouncementAdmin,
  deleteExpenseAdmin,
  deletePrizeAdmin,
  downloadSubmissionAdmin,
  exportRegistrationsCsv,
  getAdminOverview,
  getRegistrationDetail,
  getSettingsAdmin,
  listAnnouncementsAdmin,
  listExpensesAdmin,
  listPaymentsAdmin,
  listPrizesAdmin,
  listRegistrations,
  listRoundsAdmin,
  listSubmissions,
  saveEvaluation,
  updatePaymentLedger,
  updateRoundAdmin,
  updateSettingAdmin,
  updateTeamStage,
} from '../controllers/adminController.js';

const router = Router();
router.use(authenticateAdmin);

router.get('/overview', getAdminOverview);
router.get('/registrations', listRegistrations);
router.get('/registrations/export/csv', exportRegistrationsCsv);
router.get('/registrations/:id', getRegistrationDetail);
router.patch('/registrations/:id/stage', updateTeamStage);

router.get('/submissions', listSubmissions);
router.get('/submissions/:submissionId/download', downloadSubmissionAdmin);
router.post('/evaluations', saveEvaluation);

router.get('/payments', listPaymentsAdmin);
router.patch('/payments/:id', updatePaymentLedger);

router.get('/rounds', listRoundsAdmin);
router.put('/rounds/:roundNumber', updateRoundAdmin);

router.get('/announcements', listAnnouncementsAdmin);
router.post('/announcements', createAnnouncementAdmin);
router.delete('/announcements/:id', deleteAnnouncementAdmin);

router.get('/prizes', listPrizesAdmin);
router.post('/prizes', createPrizeAdmin);
router.delete('/prizes/:id', deletePrizeAdmin);

router.get('/expenses', listExpensesAdmin);
router.post('/expenses', createExpenseAdmin);
router.delete('/expenses/:id', deleteExpenseAdmin);

router.get('/settings', getSettingsAdmin);
router.put('/settings/:key', updateSettingAdmin);

export default router;

