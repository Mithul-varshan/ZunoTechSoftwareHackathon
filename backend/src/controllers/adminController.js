import { z } from 'zod';
import { pool, withTransaction } from '../config/database.js';
import { env } from '../config/env.js';
import { AppError } from '../middleware/errorHandler.js';
import { getSubmissionDownload } from '../services/storageService.js';

function parseJson(val, fallback) {
  if (val === null || val === undefined) return fallback;
  if (typeof val === 'object') return val;
  try {
    return JSON.parse(val);
  } catch {
    return fallback;
  }
}

function csvEscape(value) {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function getAdminOverview(req, res, next) {
  try {
    const [[regStats]] = await pool.query(`
      SELECT
        COUNT(*) AS total_attempts,
        SUM(CASE WHEN payment_status = 'paid' THEN 1 ELSE 0 END) AS paid_teams,
        SUM(CASE WHEN payment_status = 'pending' THEN 1 ELSE 0 END) AS pending_teams,
        SUM(CASE WHEN payment_status = 'failed' THEN 1 ELSE 0 END) AS failed_teams,
        SUM(CASE WHEN payment_status = 'refunded' THEN 1 ELSE 0 END) AS refunded_teams,
        SUM(CASE WHEN payment_status = 'paid' AND current_round = 1 THEN 1 ELSE 0 END) AS round_1_teams,
        SUM(CASE WHEN payment_status = 'paid' AND current_round = 2 THEN 1 ELSE 0 END) AS round_2_teams,
        SUM(CASE WHEN payment_status = 'paid' AND current_round = 3 THEN 1 ELSE 0 END) AS round_3_teams
      FROM registrations
    `);

    const [[memberStats]] = await pool.query(`
      SELECT COALESCE(SUM(t.member_count), 0) AS total_confirmed_participants
      FROM teams t
      INNER JOIN registrations r ON r.team_id = t.id
      WHERE r.payment_status = 'paid'
    `);

    const [[payStats]] = await pool.query(`
      SELECT
        SUM(CASE WHEN status = 'captured' THEN 1 ELSE 0 END) AS successful_payments,
        SUM(CASE WHEN status = 'failed' THEN 1 ELSE 0 END) AS failed_payments,
        SUM(CASE WHEN status = 'refunded' THEN 1 ELSE 0 END) AS refunded_payments,
        COALESCE(SUM(CASE WHEN status IN ('captured', 'refunded') THEN amount_paise ELSE 0 END), 0) AS gross_collected_paise,
        COALESCE(SUM(refund_amount_paise), 0) AS total_refunds_paise,
        COALESCE(SUM(gateway_fee_paise), 0) AS total_gateway_fees_paise
      FROM payments
    `);

    const [[expenseStats]] = await pool.query(`
      SELECT COALESCE(SUM(amount_inr), 0) AS total_other_expenses_inr
      FROM expenses
    `);

    const successfulCount = Number(regStats.paid_teams || 0);
    const grossByRegistrationsInr = successfulCount * env.registrationFeeInr;
    const totalCollectedRevenueInr = Number(payStats.gross_collected_paise || 0) / 100;
    const totalRefundsInr = Number(payStats.total_refunds_paise || 0) / 100;
    const totalGatewayFeesInr = Number(payStats.total_gateway_fees_paise || 0) / 100;
    const totalOtherExpensesInr = Number(expenseStats.total_other_expenses_inr || 0);
    const netEventBalanceInr =
      totalCollectedRevenueInr -
      totalRefundsInr -
      totalGatewayFeesInr -
      totalOtherExpensesInr;

    res.json({
      data: {
        counts: {
          totalAttempts: Number(regStats.total_attempts || 0),
          paidTeams: successfulCount,
          pendingTeams: Number(regStats.pending_teams || 0),
          failedTeams: Number(regStats.failed_teams || 0),
          refundedTeams: Number(regStats.refunded_teams || 0),
          totalConfirmedParticipants: Number(memberStats.total_confirmed_participants || 0),
          successfulPayments: Number(payStats.successful_payments || 0),
          failedPayments: Number(payStats.failed_payments || 0),
          round1Teams: Number(regStats.round_1_teams || 0),
          round2Teams: Number(regStats.round_2_teams || 0),
          round3Teams: Number(regStats.round_3_teams || 0),
        },
        financialSummary: {
          feePerTeamInr: env.registrationFeeInr,
          successfulRegistrationsCount: successfulCount,
          grossRegistrationValueInr: grossByRegistrationsInr,
          totalCollectedRevenueInr,
          totalRefundsInr,
          totalGatewayFeesInr,
          totalOtherExpensesInr,
          netEventBalanceInr,
        },
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function listRegistrations(req, res, next) {
  try {
    const search = String(req.query.search || '').trim();
    const college = String(req.query.college || '').trim();
    const location = String(req.query.location || '').trim();
    const paymentStatus = String(req.query.paymentStatus || '').trim();
    const round = req.query.round ? Number(req.query.round) : null;

    const conditions = [];
    const params = [];

    if (search) {
      conditions.push('(t.team_name LIKE ? OR r.registration_code LIKE ? OR pr.email LIKE ?)');
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }
    if (college) {
      conditions.push('t.college LIKE ?');
      params.push(`%${college}%`);
    }
    if (location) {
      conditions.push('(t.city LIKE ? OR t.state LIKE ?)');
      params.push(`%${location}%`, `%${location}%`);
    }
    if (paymentStatus) {
      conditions.push('r.payment_status = ?');
      params.push(paymentStatus);
    }
    if (round && [1, 2, 3].includes(round)) {
      conditions.push('r.current_round = ?');
      params.push(round);
    }

    const whereSql = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const [rows] = await pool.execute(
      `SELECT r.id AS registration_id, r.registration_code, r.payment_status, r.current_round,
              r.stage_status, r.fee_amount_paise, r.confirmed_at, r.created_at,
              t.id AS team_id, t.team_name, t.college, t.city, t.state, t.member_count,
              pr.full_name AS leader_name, pr.email AS leader_email, pr.phone AS leader_phone,
              pj.project_title, pj.domain,
              (SELECT razorpay_payment_id FROM payments p WHERE p.registration_id = r.id ORDER BY p.id DESC LIMIT 1) AS payment_id
       FROM registrations r
       INNER JOIN teams t ON t.id = r.team_id
       INNER JOIN participants pr ON pr.id = t.leader_participant_id
       LEFT JOIN projects pj ON pj.team_id = t.id
       ${whereSql}
       ORDER BY r.created_at DESC
       LIMIT 500`,
      params
    );

    res.json({ data: rows });
  } catch (err) {
    next(err);
  }
}

export async function getRegistrationDetail(req, res, next) {
  try {
    const registrationId = Number(req.params.id);
    const [rows] = await pool.execute(
      `SELECT r.id AS registration_id, r.registration_code, r.payment_status, r.current_round,
              r.stage_status, r.fee_amount_paise, r.confirmed_at, r.created_at,
              t.id AS team_id, t.team_name, t.college, t.city, t.state, t.member_count,
              pr.full_name AS leader_name, pr.email AS leader_email, pr.phone AS leader_phone,
              pr.department AS leader_department, pr.year_of_study AS leader_year,
              pj.project_title, pj.domain, pj.short_description, pj.problem_statement, pj.proposed_solution
       FROM registrations r
       INNER JOIN teams t ON t.id = r.team_id
       INNER JOIN participants pr ON pr.id = t.leader_participant_id
       LEFT JOIN projects pj ON pj.team_id = t.id
       WHERE r.id = ?
       LIMIT 1`,
      [registrationId]
    );
    if (!rows.length) {
      throw new AppError('Registration not found.', 404);
    }

    const [members] = await pool.execute(
      'SELECT * FROM team_members WHERE team_id = ? ORDER BY is_leader DESC, id ASC',
      [rows[0].team_id]
    );
    const [payments] = await pool.execute(
      'SELECT * FROM payments WHERE registration_id = ? ORDER BY id DESC',
      [registrationId]
    );
    const [submissions] = await pool.execute(
      `SELECT s.*, e.id AS evaluation_id, e.criteria_scores, e.total_score, e.max_score,
              e.reviewer_comments, e.decision, e.evaluated_at
       FROM submissions s
       LEFT JOIN evaluations e ON e.submission_id = s.id
       WHERE s.registration_id = ?
       ORDER BY s.round_number ASC`,
      [registrationId]
    );

    res.json({
      data: {
        registration: rows[0],
        members,
        payments,
        submissions: submissions.map((s) => ({
          ...s,
          criteria_scores: parseJson(s.criteria_scores, null),
        })),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function exportRegistrationsCsv(req, res, next) {
  try {
    const [rows] = await pool.query(`
      SELECT r.registration_code, t.team_name, pr.full_name AS leader_name,
             pr.email AS leader_email, pr.phone, t.college, pr.department, pr.year_of_study,
             t.city, t.state, t.member_count, pj.project_title, pj.domain,
             r.payment_status, r.fee_amount_paise, r.current_round, r.stage_status,
             r.confirmed_at, r.created_at
      FROM registrations r
      INNER JOIN teams t ON t.id = r.team_id
      INNER JOIN participants pr ON pr.id = t.leader_participant_id
      LEFT JOIN projects pj ON pj.team_id = t.id
      ORDER BY r.created_at DESC
    `);

    const headers = [
      'Registration ID',
      'Team Name',
      'Leader Name',
      'Leader Email',
      'Phone',
      'College',
      'Department',
      'Year of Study',
      'City',
      'State',
      'Members Count',
      'Project Title',
      'Domain',
      'Payment Status',
      'Fee (INR)',
      'Current Round',
      'Stage Status',
      'Confirmed At',
      'Created At',
    ];

    const lines = [
      headers.map(csvEscape).join(','),
      ...rows.map((r) =>
        [
          r.registration_code || 'UNCONFIRMED',
          r.team_name,
          r.leader_name,
          r.leader_email,
          r.phone,
          r.college,
          r.department,
          r.year_of_study,
          r.city,
          r.state,
          r.member_count,
          r.project_title || '',
          r.domain || '',
          r.payment_status,
          Number(r.fee_amount_paise || 0) / 100,
          r.current_round,
          r.stage_status,
          r.confirmed_at ? new Date(r.confirmed_at).toISOString() : '',
          r.created_at ? new Date(r.created_at).toISOString() : '',
        ]
          .map(csvEscape)
          .join(',')
      ),
    ];

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="zunotech-registrations.csv"');
    res.send(lines.join('\r\n'));
  } catch (err) {
    next(err);
  }
}

export async function listSubmissions(req, res, next) {
  try {
    const round = req.query.round ? Number(req.query.round) : null;
    const params = [];
    const whereSql = round && [1, 2, 3].includes(round) ? 'WHERE s.round_number = ?' : '';
    if (whereSql) params.push(round);

    const [rows] = await pool.execute(
      `SELECT s.*, r.registration_code, r.current_round, r.stage_status,
              t.team_name, t.college, pj.project_title, pj.domain,
              e.id AS evaluation_id, e.criteria_scores, e.total_score, e.max_score,
              e.reviewer_comments, e.decision, e.evaluated_at
       FROM submissions s
       INNER JOIN registrations r ON r.id = s.registration_id
       INNER JOIN teams t ON t.id = r.team_id
       LEFT JOIN projects pj ON pj.team_id = t.id
       LEFT JOIN evaluations e ON e.submission_id = s.id
       ${whereSql}
       ORDER BY s.updated_at DESC`,
      params
    );

    res.json({
      data: rows.map((row) => ({
        ...row,
        criteria_scores: parseJson(row.criteria_scores, null),
      })),
    });
  } catch (err) {
    next(err);
  }
}

export async function downloadSubmissionAdmin(req, res, next) {
  try {
    const submissionId = Number(req.params.submissionId);
    const [rows] = await pool.execute(
      `SELECT file_key, file_original_name, file_mime_type, storage_driver
       FROM submissions WHERE id = ? LIMIT 1`,
      [submissionId]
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
    res.setHeader('Content-Disposition', `attachment; filename="${fileResult.filename}"`);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.send(fileResult.buffer);
  } catch (err) {
    next(err);
  }
}

const evaluationSchema = z.object({
  submissionId: z.number().int().positive(),
  criteriaScores: z.record(z.number().min(0)),
  reviewerComments: z.string().max(3000).optional().default(''),
  decision: z.enum(['pending', 'shortlisted', 'rejected', 'winner']),
});

export async function saveEvaluation(req, res, next) {
  try {
    const parsed = evaluationSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(parsed.error.issues[0]?.message || 'Invalid evaluation input.', 400);
    }

    const { submissionId, criteriaScores, reviewerComments, decision } = parsed.data;

    const result = await withTransaction(async (conn) => {
      const [subRows] = await conn.execute(
        `SELECT s.id, s.registration_id, s.round_number, r.current_round
         FROM submissions s
         INNER JOIN registrations r ON r.id = s.registration_id
         WHERE s.id = ? LIMIT 1`,
        [submissionId]
      );
      if (!subRows.length) {
        throw new AppError('Submission not found.', 404);
      }
      const sub = subRows[0];

      const [roundRows] = await conn.execute(
        'SELECT scoring_weights FROM rounds WHERE round_number = ? LIMIT 1',
        [sub.round_number]
      );
      const weights = parseJson(roundRows[0]?.scoring_weights, []);

      let totalScore = 0;
      let maxScore = 0;
      for (const w of weights) {
        const cap = Number(w.maxScore || 0);
        const given = Number(criteriaScores[w.key] ?? 0);
        if (given > cap) {
          throw new AppError(`Score for "${w.label}" cannot exceed ${cap}.`, 400);
        }
        totalScore += given;
        maxScore += cap;
      }

      if (weights.length === 0) {
        totalScore = Object.values(criteriaScores).reduce((sum, v) => sum + Number(v || 0), 0);
        maxScore = 100;
      }

      await conn.execute(
        `INSERT INTO evaluations
           (submission_id, registration_id, round_number, admin_id, criteria_scores, total_score, max_score, reviewer_comments, decision)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           admin_id = VALUES(admin_id),
           criteria_scores = VALUES(criteria_scores),
           total_score = VALUES(total_score),
           max_score = VALUES(max_score),
           reviewer_comments = VALUES(reviewer_comments),
           decision = VALUES(decision),
           evaluated_at = NOW()`,
        [
          submissionId,
          sub.registration_id,
          sub.round_number,
          req.admin.id,
          JSON.stringify(criteriaScores),
          totalScore,
          maxScore,
          reviewerComments,
          decision,
        ]
      );

      // Update registration stage / round progression based on decision
      if (decision === 'rejected') {
        await conn.execute(
          `UPDATE registrations SET stage_status = 'rejected' WHERE id = ?`,
          [sub.registration_id]
        );
      } else if (decision === 'shortlisted') {
        if (sub.round_number === 1) {
          await conn.execute(
            `UPDATE registrations
             SET current_round = GREATEST(current_round, 2),
                 stage_status = 'shortlisted_round_2'
             WHERE id = ?`,
            [sub.registration_id]
          );
        } else if (sub.round_number === 2) {
          await conn.execute(
            `UPDATE registrations
             SET current_round = GREATEST(current_round, 3),
                 stage_status = 'finalist_round_3'
             WHERE id = ?`,
            [sub.registration_id]
          );
        }
      } else if (decision === 'winner') {
        await conn.execute(
          `UPDATE registrations SET current_round = 3, stage_status = 'completed' WHERE id = ?`,
          [sub.registration_id]
        );
      }

      return { totalScore, maxScore, decision };
    });

    res.json({ data: result });
  } catch (err) {
    next(err);
  }
}

const stageUpdateSchema = z.object({
  currentRound: z.number().int().min(1).max(3),
  stageStatus: z.enum([
    'registered',
    'round_1_submitted',
    'shortlisted_round_2',
    'round_2_submitted',
    'finalist_round_3',
    'round_3_submitted',
    'completed',
    'rejected',
  ]),
});

export async function updateTeamStage(req, res, next) {
  try {
    const registrationId = Number(req.params.id);
    const parsed = stageUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(parsed.error.issues[0]?.message || 'Invalid stage update.', 400);
    }

    await pool.execute(
      `UPDATE registrations SET current_round = ?, stage_status = ? WHERE id = ?`,
      [parsed.data.currentRound, parsed.data.stageStatus, registrationId]
    );
    res.json({ data: { updated: true } });
  } catch (err) {
    next(err);
  }
}

export async function listPaymentsAdmin(req, res, next) {
  try {
    const [rows] = await pool.query(`
      SELECT p.*, r.registration_code, r.payment_status, t.team_name, pr.email AS leader_email
      FROM payments p
      INNER JOIN registrations r ON r.id = p.registration_id
      INNER JOIN teams t ON t.id = r.team_id
      INNER JOIN participants pr ON pr.id = t.leader_participant_id
      ORDER BY p.created_at DESC
      LIMIT 500
    `);
    res.json({ data: rows });
  } catch (err) {
    next(err);
  }
}

export async function updatePaymentLedger(req, res, next) {
  try {
    const paymentRowId = Number(req.params.id);
    const gatewayFeeInr = Number(req.body?.gatewayFeeInr ?? 0);
    const refundAmountInr = Number(req.body?.refundAmountInr ?? 0);
    const status = req.body?.status;

    if (gatewayFeeInr < 0 || refundAmountInr < 0) {
      throw new AppError('Amounts cannot be negative.', 400);
    }

    await withTransaction(async (conn) => {
      const [rows] = await conn.execute(
        'SELECT id, registration_id FROM payments WHERE id = ? LIMIT 1 FOR UPDATE',
        [paymentRowId]
      );
      if (!rows.length) throw new AppError('Payment record not found.', 404);

      await conn.execute(
        `UPDATE payments
         SET gateway_fee_paise = ?,
             refund_amount_paise = ?,
             status = COALESCE(?, status),
             refunded_at = CASE WHEN ? = 'refunded' THEN COALESCE(refunded_at, NOW()) ELSE refunded_at END
         WHERE id = ?`,
        [
          Math.round(gatewayFeeInr * 100),
          Math.round(refundAmountInr * 100),
          status || null,
          status || '',
          paymentRowId,
        ]
      );

      if (status === 'refunded') {
        await conn.execute(
          `UPDATE registrations SET payment_status = 'refunded' WHERE id = ?`,
          [rows[0].registration_id]
        );
      }
    });

    res.json({ data: { updated: true } });
  } catch (err) {
    next(err);
  }
}

export async function listRoundsAdmin(req, res, next) {
  try {
    const [rows] = await pool.query('SELECT * FROM rounds ORDER BY round_number ASC');
    res.json({
      data: rows.map((r) => ({
        ...r,
        is_submission_open: Boolean(r.is_submission_open),
        allow_resubmission: Boolean(r.allow_resubmission),
        scoring_weights: parseJson(r.scoring_weights, []),
      })),
    });
  } catch (err) {
    next(err);
  }
}

export async function updateRoundAdmin(req, res, next) {
  try {
    const roundNumber = Number(req.params.roundNumber);
    if (![1, 2, 3].includes(roundNumber)) {
      throw new AppError('Invalid round number.', 400);
    }

    const {
      startDate = null,
      endDate = null,
      submissionDeadline = null,
      scheduleStatus = '',
      isSubmissionOpen = false,
      allowResubmission = true,
      scoringWeights,
    } = req.body || {};

    await pool.execute(
      `UPDATE rounds
       SET start_date = ?,
           end_date = ?,
           submission_deadline = ?,
           schedule_status = ?,
           is_submission_open = ?,
           allow_resubmission = ?,
           scoring_weights = COALESCE(?, scoring_weights)
       WHERE round_number = ?`,
      [
        startDate || null,
        endDate || null,
        submissionDeadline || null,
        scheduleStatus || null,
        isSubmissionOpen ? 1 : 0,
        allowResubmission ? 1 : 0,
        Array.isArray(scoringWeights) ? JSON.stringify(scoringWeights) : null,
        roundNumber,
      ]
    );

    res.json({ data: { updated: true } });
  } catch (err) {
    next(err);
  }
}

export async function listAnnouncementsAdmin(req, res, next) {
  try {
    const [rows] = await pool.query('SELECT * FROM announcements ORDER BY is_pinned DESC, created_at DESC');
    res.json({ data: rows });
  } catch (err) {
    next(err);
  }
}

export async function createAnnouncementAdmin(req, res, next) {
  try {
    const title = String(req.body?.title || '').trim();
    const message = String(req.body?.message || '').trim();
    const targetRound = req.body?.targetRound ? Number(req.body.targetRound) : null;
    const isPinned = Boolean(req.body?.isPinned);

    if (!title || !message) {
      throw new AppError('Announcement title and message are required.', 400);
    }

    const [result] = await pool.execute(
      `INSERT INTO announcements (title, message, target_round, is_pinned, is_published, created_by)
       VALUES (?, ?, ?, ?, 1, ?)`,
      [title, message, targetRound, isPinned ? 1 : 0, req.admin.id]
    );

    res.status(201).json({ data: { id: result.insertId } });
  } catch (err) {
    next(err);
  }
}

export async function deleteAnnouncementAdmin(req, res, next) {
  try {
    await pool.execute('DELETE FROM announcements WHERE id = ?', [Number(req.params.id)]);
    res.json({ data: { deleted: true } });
  } catch (err) {
    next(err);
  }
}

export async function listPrizesAdmin(req, res, next) {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM prize_distributions ORDER BY display_order ASC, id ASC'
    );
    res.json({ data: rows });
  } catch (err) {
    next(err);
  }
}

export async function createPrizeAdmin(req, res, next) {
  try {
    const title = String(req.body?.title || '').trim();
    const amountInr = req.body?.amountInr ? Number(req.body.amountInr) : null;
    const label = String(req.body?.label || '').trim() || null;
    const description = String(req.body?.description || '').trim() || null;
    const displayOrder = Number(req.body?.displayOrder || 0);
    const isPublished = req.body?.isPublished !== false;

    if (!title) throw new AppError('Prize title is required.', 400);

    const [result] = await pool.execute(
      `INSERT INTO prize_distributions (title, amount_inr, label, description, display_order, is_published)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [title, amountInr, label, description, displayOrder, isPublished ? 1 : 0]
    );
    res.status(201).json({ data: { id: result.insertId } });
  } catch (err) {
    next(err);
  }
}

export async function deletePrizeAdmin(req, res, next) {
  try {
    await pool.execute('DELETE FROM prize_distributions WHERE id = ?', [Number(req.params.id)]);
    res.json({ data: { deleted: true } });
  } catch (err) {
    next(err);
  }
}

export async function listExpensesAdmin(req, res, next) {
  try {
    const [rows] = await pool.query('SELECT * FROM expenses ORDER BY incurred_on DESC, id DESC');
    res.json({ data: rows });
  } catch (err) {
    next(err);
  }
}

export async function createExpenseAdmin(req, res, next) {
  try {
    const title = String(req.body?.title || '').trim();
    const category = String(req.body?.category || 'Operations').trim();
    const amountInr = Number(req.body?.amountInr);
    const incurredOn = req.body?.incurredOn || null;
    const notes = String(req.body?.notes || '').trim() || null;

    if (!title || !Number.isFinite(amountInr) || amountInr < 0) {
      throw new AppError('Valid expense title and non-negative amount are required.', 400);
    }

    const [result] = await pool.execute(
      `INSERT INTO expenses (title, category, amount_inr, incurred_on, notes, created_by)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [title, category, amountInr, incurredOn, notes, req.admin.id]
    );
    res.status(201).json({ data: { id: result.insertId } });
  } catch (err) {
    next(err);
  }
}

export async function deleteExpenseAdmin(req, res, next) {
  try {
    await pool.execute('DELETE FROM expenses WHERE id = ?', [Number(req.params.id)]);
    res.json({ data: { deleted: true } });
  } catch (err) {
    next(err);
  }
}

export async function getSettingsAdmin(req, res, next) {
  try {
    const [rows] = await pool.query('SELECT setting_key, setting_value FROM site_settings');
    const settings = {};
    for (const row of rows) {
      settings[row.setting_key] = parseJson(row.setting_value, {});
    }
    res.json({ data: settings });
  } catch (err) {
    next(err);
  }
}

const ALLOWED_SETTING_KEYS = new Set([
  'faqs',
  'contact',
  'prizePool',
  'registration',
  'policies',
]);

export async function updateSettingAdmin(req, res, next) {
  try {
    const key = req.params.key;
    if (!ALLOWED_SETTING_KEYS.has(key)) {
      throw new AppError(`Invalid setting key "${key}".`, 400);
    }
    const value = req.body?.value;
    if (value === undefined) {
      throw new AppError('Setting value is required.', 400);
    }

    await pool.execute(
      `INSERT INTO site_settings (setting_key, setting_value)
       VALUES (?, ?)
       ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
      [key, JSON.stringify(value)]
    );

    res.json({ data: { updated: true, key } });
  } catch (err) {
    next(err);
  }
}

