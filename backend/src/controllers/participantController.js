import { z } from 'zod';
import { pool, withTransaction } from '../config/database.js';
import { AppError } from '../middleware/errorHandler.js';
import {
  deleteSubmissionFile,
  getSubmissionDownload,
  uploadSubmissionFile,
} from '../services/storageService.js';

const urlOptionalSchema = z
  .string()
  .trim()
  .refine((val) => !val || /^https?:\/\/.+/i.test(val), {
    message: 'URL must start with http:// or https://',
  });

async function getRegistrationForParticipant(participantId) {
  const [rows] = await pool.execute(
    `SELECT r.id AS registration_id, r.registration_code, r.payment_status, r.current_round,
            r.stage_status, r.fee_amount_paise, r.confirmed_at,
            t.id AS team_id, t.team_name, t.college, t.city, t.state, t.member_count,
            pr.id AS leader_id, pr.full_name AS leader_name, pr.email AS leader_email, pr.phone AS leader_phone,
            pj.project_title, pj.domain, pj.short_description, pj.problem_statement, pj.proposed_solution
     FROM registrations r
     INNER JOIN teams t ON t.id = r.team_id
     INNER JOIN participants pr ON pr.id = t.leader_participant_id
     LEFT JOIN projects pj ON pj.team_id = t.id
     WHERE pr.id = ?
     LIMIT 1`,
    [participantId]
  );

  if (!rows.length) {
    throw new AppError('Team registration not found.', 404);
  }
  return rows[0];
}

export async function getParticipantDashboard(req, res, next) {
  try {
    const reg = await getRegistrationForParticipant(req.participant.id);

    const [members] = await pool.execute(
      `SELECT id, full_name, email, college, department, year_of_study, is_leader
       FROM team_members
       WHERE team_id = ?
       ORDER BY is_leader DESC, id ASC`,
      [reg.team_id]
    );

    const [payments] = await pool.execute(
      `SELECT razorpay_order_id, razorpay_payment_id, amount_paise, currency, status, method, paid_at
       FROM payments
       WHERE registration_id = ?
       ORDER BY id DESC
       LIMIT 1`,
      [reg.registration_id]
    );

    const [rounds] = await pool.query(
      `SELECT round_number, code, name, tagline, start_date, end_date,
              submission_deadline, schedule_status, is_submission_open, allow_resubmission
       FROM rounds
       ORDER BY round_number ASC`
    );

    const [submissions] = await pool.execute(
      `SELECT s.id, s.round_number, s.file_original_name, s.file_size_bytes,
              s.demo_url, s.github_url, s.notes, s.business_summary, s.version,
              s.submitted_at, s.updated_at,
              e.decision AS evaluation_decision, e.reviewer_comments
       FROM submissions s
       LEFT JOIN evaluations e ON e.submission_id = s.id
       WHERE s.registration_id = ?
       ORDER BY s.round_number ASC`,
      [reg.registration_id]
    );

    const [announcements] = await pool.query(
      `SELECT id, title, message, target_round, is_pinned, created_at
       FROM announcements
       WHERE is_published = 1
       ORDER BY is_pinned DESC, created_at DESC
       LIMIT 30`
    );

    res.json({
      data: {
        registration: {
          id: reg.registration_id,
          registrationCode: reg.registration_code,
          paymentStatus: reg.payment_status,
          currentRound: reg.current_round,
          stageStatus: reg.stage_status,
          feeAmountPaise: reg.fee_amount_paise,
          confirmedAt: reg.confirmed_at,
        },
        team: {
          id: reg.team_id,
          teamName: reg.team_name,
          college: reg.college,
          city: reg.city,
          state: reg.state,
          memberCount: reg.member_count,
          leaderName: reg.leader_name,
          leaderEmail: reg.leader_email,
          leaderPhone: reg.leader_phone,
          members: members.map((m) => ({
            id: m.id,
            fullName: m.full_name,
            email: m.email,
            college: m.college,
            department: m.department,
            yearOfStudy: m.year_of_study,
            isLeader: Boolean(m.is_leader),
          })),
        },
        project: {
          projectTitle: reg.project_title,
          domain: reg.domain,
          shortDescription: reg.short_description,
          problemStatement: reg.problem_statement,
          proposedSolution: reg.proposed_solution,
        },
        payment: payments[0] || null,
        rounds: rounds.map((r) => ({
          roundNumber: r.round_number,
          code: r.code,
          name: r.name,
          tagline: r.tagline,
          startDate: r.start_date,
          endDate: r.end_date,
          submissionDeadline: r.submission_deadline,
          scheduleStatus: r.schedule_status,
          isSubmissionOpen: Boolean(r.is_submission_open),
          allowResubmission: Boolean(r.allow_resubmission),
        })),
        submissions: submissions.map((s) => ({
          id: s.id,
          roundNumber: s.round_number,
          fileName: s.file_original_name,
          fileSizeBytes: s.file_size_bytes,
          demoUrl: s.demo_url,
          githubUrl: s.github_url,
          notes: s.notes,
          businessSummary: s.business_summary,
          version: s.version,
          submittedAt: s.submitted_at,
          updatedAt: s.updated_at,
          evaluationDecision: s.evaluation_decision || 'pending',
          reviewerComments: s.reviewer_comments || null,
        })),
        announcements: announcements.map((a) => ({
          id: a.id,
          title: a.title,
          message: a.message,
          targetRound: a.target_round,
          isPinned: Boolean(a.is_pinned),
          createdAt: a.created_at,
        })),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function submitRoundWork(req, res, next) {
  try {
    const roundNumber = Number(req.params.roundNumber);
    if (![1, 2, 3].includes(roundNumber)) {
      throw new AppError('Invalid competition round.', 400);
    }

    const reg = await getRegistrationForParticipant(req.participant.id);
    if (reg.payment_status !== 'paid') {
      throw new AppError('Payment must be verified before making submissions.', 403);
    }
    if (reg.stage_status === 'rejected') {
      throw new AppError('Your team is no longer active in this competition stage.', 403);
    }

    // Verify round status & deadline
    const [roundRows] = await pool.execute(
      `SELECT round_number, is_submission_open, allow_resubmission, submission_deadline
       FROM rounds WHERE round_number = ? LIMIT 1`,
      [roundNumber]
    );
    if (!roundRows.length) {
      throw new AppError('Competition round configuration not found.', 404);
    }
    const roundCfg = roundRows[0];
    if (!roundCfg.is_submission_open) {
      throw new AppError(`Round ${roundNumber} submissions are not currently active.`, 403);
    }
    if (
      roundCfg.submission_deadline &&
      new Date(roundCfg.submission_deadline).getTime() < Date.now()
    ) {
      throw new AppError(`The submission deadline for Round ${roundNumber} has passed.`, 403);
    }

    // Enforce round progression eligibility
    if (roundNumber === 2 && reg.current_round < 2) {
      throw new AppError('Your team has not been shortlisted for Round 2 yet.', 403);
    }
    if (roundNumber === 3 && reg.current_round < 3) {
      throw new AppError('Your team has not been selected as a Round 3 finalist yet.', 403);
    }

    const demoUrlCheck = urlOptionalSchema.safeParse(req.body?.demoUrl || '');
    const githubUrlCheck = urlOptionalSchema.safeParse(req.body?.githubUrl || '');
    if (!demoUrlCheck.success) {
      throw new AppError(`Demo URL invalid: ${demoUrlCheck.error.issues[0]?.message}`, 400);
    }
    if (!githubUrlCheck.success) {
      throw new AppError(`GitHub URL invalid: ${githubUrlCheck.error.issues[0]?.message}`, 400);
    }

    const demoUrl = demoUrlCheck.data || null;
    const githubUrl = githubUrlCheck.data || null;
    const notes = String(req.body?.notes || '').trim() || null;
    const businessSummary = String(req.body?.businessSummary || '').trim() || null;

    // Check existing submission
    const [existingRows] = await pool.execute(
      `SELECT id, file_key, file_original_name, file_mime_type, file_size_bytes, storage_driver, version
       FROM submissions
       WHERE registration_id = ? AND round_number = ?
       LIMIT 1`,
      [reg.registration_id, roundNumber]
    );
    const existing = existingRows[0] || null;

    if (existing && !roundCfg.allow_resubmission) {
      throw new AppError(`Resubmission before deadline is disabled for Round ${roundNumber}.`, 403);
    }

    // Round-specific required inputs
    if (roundNumber === 1 && !req.file && !existing?.file_key) {
      throw new AppError('Please upload your Round 1 presentation (PPT, PPTX, or PDF).', 400);
    }
    if (roundNumber === 2 && !demoUrl && !githubUrl && !req.file && !existing?.file_key) {
      throw new AppError(
        'Provide at least a prototype/demo URL, GitHub repository link, or supporting document.',
        400
      );
    }
    if (roundNumber === 3 && !req.file && !existing?.file_key && !demoUrl) {
      throw new AppError(
        'Provide your final presentation file or demo URL for Round 3.',
        400
      );
    }

    let uploaded = null;
    if (req.file) {
      uploaded = await uploadSubmissionFile({
        registrationId: reg.registration_id,
        roundNumber,
        file: req.file,
      });
    }

    const stageMap = {
      1: 'round_1_submitted',
      2: 'round_2_submitted',
      3: 'round_3_submitted',
    };

    const saved = await withTransaction(async (conn) => {
      if (existing) {
        await conn.execute(
          `UPDATE submissions
           SET file_key = COALESCE(?, file_key),
               file_original_name = COALESCE(?, file_original_name),
               file_mime_type = COALESCE(?, file_mime_type),
               file_size_bytes = COALESCE(?, file_size_bytes),
               storage_driver = COALESCE(?, storage_driver),
               demo_url = ?,
               github_url = ?,
               notes = ?,
               business_summary = ?,
               version = version + 1,
               updated_at = NOW()
           WHERE id = ?`,
          [
            uploaded?.fileKey || null,
            req.file?.originalname || null,
            req.file?.mimetype || null,
            req.file?.size || null,
            uploaded?.storageDriver || null,
            demoUrl,
            githubUrl,
            notes,
            businessSummary,
            existing.id,
          ]
        );
      } else {
        await conn.execute(
          `INSERT INTO submissions
             (registration_id, round_number, file_key, file_original_name, file_mime_type,
              file_size_bytes, storage_driver, demo_url, github_url, notes, business_summary)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            reg.registration_id,
            roundNumber,
            uploaded?.fileKey || null,
            req.file?.originalname || null,
            req.file?.mimetype || null,
            req.file?.size || null,
            uploaded?.storageDriver || null,
            demoUrl,
            githubUrl,
            notes,
            businessSummary,
          ]
        );
      }

      await conn.execute(
        `UPDATE registrations SET stage_status = ? WHERE id = ? AND current_round = ?`,
        [stageMap[roundNumber], reg.registration_id, roundNumber]
      );

      const [updated] = await conn.execute(
        `SELECT id, round_number, file_original_name, file_size_bytes, demo_url, github_url,
                notes, business_summary, version, submitted_at, updated_at
         FROM submissions
         WHERE registration_id = ? AND round_number = ?
         LIMIT 1`,
        [reg.registration_id, roundNumber]
      );
      return updated[0];
    });

    if (uploaded && existing?.file_key) {
      deleteSubmissionFile({
        fileKey: existing.file_key,
        storageDriver: existing.storage_driver,
      }).catch(() => {});
    }

    res.json({
      data: {
        id: saved.id,
        roundNumber: saved.round_number,
        fileName: saved.file_original_name,
        fileSizeBytes: saved.file_size_bytes,
        demoUrl: saved.demo_url,
        githubUrl: saved.github_url,
        notes: saved.notes,
        businessSummary: saved.business_summary,
        version: saved.version,
        submittedAt: saved.submitted_at,
        updatedAt: saved.updated_at,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function downloadOwnSubmissionFile(req, res, next) {
  try {
    const submissionId = Number(req.params.submissionId);
    const reg = await getRegistrationForParticipant(req.participant.id);

    const [rows] = await pool.execute(
      `SELECT file_key, file_original_name, file_mime_type, storage_driver
       FROM submissions
       WHERE id = ? AND registration_id = ?
       LIMIT 1`,
      [submissionId, reg.registration_id]
    );
    if (!rows.length || !rows[0].file_key) {
      throw new AppError('Submission file not found.', 404);
    }

    const fileResult = await getSubmissionDownload({
      fileKey: rows[0].file_key,
      storageDriver: rows[0].storage_driver,
      originalName: rows[0].file_original_name,
      mimeType: rows[0].file_mime_type,
    });

    if (fileResult.mode === 'redirect') {
      return res.redirect(fileResult.url);
    }

    res.setHeader('Content-Type', fileResult.mimeType);
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${fileResult.filename}"`
    );
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.send(fileResult.buffer);
  } catch (err) {
    next(err);
  }
}

