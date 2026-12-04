import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { withTransaction } from '../config/database.js';
import { env } from '../config/env.js';
import { AppError } from '../middleware/errorHandler.js';
import { signParticipantToken } from '../middleware/auth.js';
import { createRazorpayOrder, verifyPaymentSignature } from '../services/razorpayService.js';
import { sendRegistrationConfirmationEmail } from '../services/emailService.js';
import { generateRegistrationCode } from '../utils/registrationId.js';

const memberSchema = z.object({
  fullName: z.string().trim().min(2).max(150),
  email: z.string().trim().email().max(190),
  college: z.string().trim().min(2).max(220),
  department: z.string().trim().min(1).max(150),
  yearOfStudy: z.string().trim().min(1).max(80),
});

const createOrderSchema = z.object({
  team: z.object({
    teamName: z.string().trim().min(2).max(160),
    leaderName: z.string().trim().min(2).max(150),
    leaderEmail: z.string().trim().email().max(190),
    phone: z.string().trim().min(10).max(20),
    college: z.string().trim().min(2).max(220),
    department: z.string().trim().min(1).max(150),
    yearOfStudy: z.string().trim().min(1).max(80),
    city: z.string().trim().min(2).max(120),
    state: z.string().trim().min(2).max(120),
    password: z.string().min(8).max(120),
  }),
  members: z.array(memberSchema).max(4).default([]),
  idea: z.object({
    projectTitle: z.string().trim().min(3).max(200),
    domain: z.string().trim().min(2).max(120),
    shortDescription: z.string().trim().min(15).max(2000),
    problemStatement: z.string().trim().min(20).max(4000),
    proposedSolution: z.string().trim().min(20).max(4000),
  }),
});

const verifyPaymentSchema = z.object({
  registrationDraftId: z.number().int().positive(),
  razorpay_order_id: z.string().trim().min(5).max(100),
  razorpay_payment_id: z.string().trim().min(5).max(100),
  razorpay_signature: z.string().trim().min(10).max(255),
});

export async function createOrder(req, res, next) {
  try {
    const parsed = createOrderSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(
        parsed.error.issues[0]?.message || 'Validation failed for registration details.',
        400,
        parsed.error.issues
      );
    }

    const { team, members, idea } = parsed.data;
    const leaderEmail = team.leaderEmail.toLowerCase();

    // Enforce unique emails across the team
    const emailSet = new Set([leaderEmail]);
    for (const m of members) {
      const mEmail = m.email.toLowerCase();
      if (emailSet.has(mEmail)) {
        throw new AppError(`Duplicate email address "${mEmail}" within the same team is not allowed.`, 400);
      }
      emailSet.add(mEmail);
    }

    const passwordHash = await bcrypt.hash(team.password, 12);
    const totalMembers = 1 + members.length;

    const draft = await withTransaction(async (conn) => {
      // Check if registration is open in site_settings
      const [regSettings] = await conn.query(
        `SELECT setting_value FROM site_settings WHERE setting_key = 'registration' LIMIT 1`
      );
      if (regSettings.length) {
        const val =
          typeof regSettings[0].setting_value === 'string'
            ? JSON.parse(regSettings[0].setting_value)
            : regSettings[0].setting_value;
        if (val?.isRegistrationOpen === false) {
          throw new AppError('Team registration is currently closed by the organizer.', 403);
        }
      }

      // Check existing leader email or team name
      const [existingLeader] = await conn.execute(
        `SELECT p.id AS participant_id, t.id AS team_id, r.id AS registration_id, r.payment_status
         FROM participants p
         LEFT JOIN teams t ON t.leader_participant_id = p.id
         LEFT JOIN registrations r ON r.team_id = t.id
         WHERE p.email = ?
         LIMIT 1 FOR UPDATE`,
        [leaderEmail]
      );

      if (existingLeader.length && existingLeader[0].payment_status === 'paid') {
        throw new AppError(
          'A confirmed team registration already exists for this team leader email.',
          409
        );
      }

      const [existingTeamName] = await conn.execute(
        `SELECT t.id AS team_id, t.leader_participant_id, r.payment_status
         FROM teams t
         LEFT JOIN registrations r ON r.team_id = t.id
         WHERE LOWER(t.team_name) = LOWER(?)
         LIMIT 1 FOR UPDATE`,
        [team.teamName]
      );

      if (
        existingTeamName.length &&
        existingTeamName[0].payment_status === 'paid'
      ) {
        throw new AppError(
          `Team name "${team.teamName}" is already registered and confirmed.`,
          409
        );
      }

      if (
        existingTeamName.length &&
        (!existingLeader.length ||
          existingTeamName[0].leader_participant_id !== existingLeader[0].participant_id)
      ) {
        throw new AppError(
          `Team name "${team.teamName}" is currently reserved by another registration.`,
          409
        );
      }

      let participantId;
      let teamId;
      let registrationId;

      if (existingLeader.length) {
        // Update pending/failed draft cleanly so user can retry without duplicate records
        participantId = existingLeader[0].participant_id;
        teamId = existingLeader[0].team_id;
        registrationId = existingLeader[0].registration_id;

        await conn.execute(
          `UPDATE participants
           SET full_name = ?, phone = ?, password_hash = ?, college = ?, department = ?,
               year_of_study = ?, city = ?, state = ?
           WHERE id = ?`,
          [
            team.leaderName,
            team.phone,
            passwordHash,
            team.college,
            team.department,
            team.yearOfStudy,
            team.city,
            team.state,
            participantId,
          ]
        );

        await conn.execute(
          `UPDATE teams
           SET team_name = ?, college = ?, city = ?, state = ?, member_count = ?
           WHERE id = ?`,
          [team.teamName, team.college, team.city, team.state, totalMembers, teamId]
        );

        await conn.execute('DELETE FROM team_members WHERE team_id = ?', [teamId]);

        await conn.execute(
          `UPDATE projects
           SET project_title = ?, domain = ?, short_description = ?, problem_statement = ?, proposed_solution = ?
           WHERE team_id = ?`,
          [
            idea.projectTitle,
            idea.domain,
            idea.shortDescription,
            idea.problemStatement,
            idea.proposedSolution,
            teamId,
          ]
        );

        await conn.execute(
          `UPDATE registrations
           SET payment_status = 'pending', fee_amount_paise = ?
           WHERE id = ?`,
          [env.registrationFeePaise, registrationId]
        );
      } else {
        const [pRes] = await conn.execute(
          `INSERT INTO participants
             (full_name, email, phone, password_hash, college, department, year_of_study, city, state)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            team.leaderName,
            leaderEmail,
            team.phone,
            passwordHash,
            team.college,
            team.department,
            team.yearOfStudy,
            team.city,
            team.state,
          ]
        );
        participantId = pRes.insertId;

        const [tRes] = await conn.execute(
          `INSERT INTO teams (team_name, leader_participant_id, college, city, state, member_count)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [team.teamName, participantId, team.college, team.city, team.state, totalMembers]
        );
        teamId = tRes.insertId;

        await conn.execute(
          `INSERT INTO projects (team_id, project_title, domain, short_description, problem_statement, proposed_solution)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [
            teamId,
            idea.projectTitle,
            idea.domain,
            idea.shortDescription,
            idea.problemStatement,
            idea.proposedSolution,
          ]
        );

        const [rRes] = await conn.execute(
          `INSERT INTO registrations (team_id, payment_status, current_round, stage_status, fee_amount_paise)
           VALUES (?, 'pending', 1, 'pending_payment', ?)`,
          [teamId, env.registrationFeePaise]
        );
        registrationId = rRes.insertId;
      }

      // Insert leader + additional members into team_members
      await conn.execute(
        `INSERT INTO team_members (team_id, full_name, email, college, department, year_of_study, is_leader)
         VALUES (?, ?, ?, ?, ?, ?, 1)`,
        [teamId, team.leaderName, leaderEmail, team.college, team.department, team.yearOfStudy]
      );

      for (const m of members) {
        await conn.execute(
          `INSERT INTO team_members (team_id, full_name, email, college, department, year_of_study, is_leader)
           VALUES (?, ?, ?, ?, ?, ?, 0)`,
          [teamId, m.fullName, m.email.toLowerCase(), m.college, m.department, m.yearOfStudy]
        );
      }

      return { registrationId, teamId, participantId };
    });

    // Create Razorpay Order on server with authoritative amount
    const order = await createRazorpayOrder({
      amountPaise: env.registrationFeePaise,
      receipt: `zt_reg_${draft.registrationId}_${Date.now()}`,
      notes: {
        registrationDraftId: String(draft.registrationId),
        teamName: team.teamName,
        leaderEmail,
      },
    });

    await withTransaction(async (conn) => {
      await conn.execute(
        `INSERT INTO payments (registration_id, razorpay_order_id, amount_paise, currency, status)
         VALUES (?, ?, ?, 'INR', 'created')`,
        [draft.registrationId, order.id, env.registrationFeePaise]
      );
    });

    res.status(201).json({
      data: {
        registrationDraftId: draft.registrationId,
        razorpayOrderId: order.id,
        razorpayKeyId: env.razorpay.keyId,
        amountPaise: env.registrationFeePaise,
        currency: 'INR',
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function verifyPayment(req, res, next) {
  try {
    const parsed = verifyPaymentSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(parsed.error.issues[0]?.message || 'Invalid payment payload.', 400);
    }

    const {
      registrationDraftId,
      razorpay_order_id: orderId,
      razorpay_payment_id: paymentId,
      razorpay_signature: signature,
    } = parsed.data;

    const isValidSignature = verifyPaymentSignature({ orderId, paymentId, signature });
    if (!isValidSignature) {
      throw new AppError('Payment signature verification failed. Registration not confirmed.', 400);
    }

    const result = await withTransaction(async (conn) => {
      const [payRows] = await conn.execute(
        `SELECT p.id AS pay_row_id, p.registration_id, p.status AS pay_status, p.razorpay_payment_id,
                r.payment_status, r.registration_code, r.team_id,
                t.team_name, t.leader_participant_id,
                pr.full_name AS leader_name, pr.email AS leader_email
         FROM payments p
         INNER JOIN registrations r ON r.id = p.registration_id
         INNER JOIN teams t ON t.id = r.team_id
         INNER JOIN participants pr ON pr.id = t.leader_participant_id
         WHERE p.razorpay_order_id = ? AND p.registration_id = ?
         LIMIT 1 FOR UPDATE`,
        [orderId, registrationDraftId]
      );

      if (!payRows.length) {
        throw new AppError('Matching payment order was not found.', 404);
      }

      const row = payRows[0];

      // Idempotent handling for duplicate callbacks or already webhook-confirmed payments
      if (row.payment_status === 'paid' && row.registration_code) {
        return {
          alreadyConfirmed: true,
          registrationId: row.registration_id,
          teamId: row.team_id,
          participantId: row.leader_participant_id,
          registrationCode: row.registration_code,
          teamName: row.team_name,
          leaderName: row.leader_name,
          leaderEmail: row.leader_email,
          paymentId: row.razorpay_payment_id || paymentId,
        };
      }

      let regCode = row.registration_code;
      if (!regCode) {
        // Generate unique registration code
        for (let attempt = 0; attempt < 5; attempt += 1) {
          const candidate = generateRegistrationCode();
          const [dup] = await conn.execute(
            'SELECT id FROM registrations WHERE registration_code = ? LIMIT 1',
            [candidate]
          );
          if (!dup.length) {
            regCode = candidate;
            break;
          }
        }
        if (!regCode) {
          regCode = `ZTIC-${new Date().getUTCFullYear()}-${row.registration_id}`;
        }
      }

      await conn.execute(
        `UPDATE payments
         SET razorpay_payment_id = ?, razorpay_signature = ?, status = 'captured', paid_at = COALESCE(paid_at, NOW())
         WHERE id = ?`,
        [paymentId, signature, row.pay_row_id]
      );

      await conn.execute(
        `UPDATE registrations
         SET registration_code = ?, payment_status = 'paid', stage_status = 'registered',
             confirmed_at = COALESCE(confirmed_at, NOW())
         WHERE id = ?`,
        [regCode, row.registration_id]
      );

      return {
        alreadyConfirmed: false,
        registrationId: row.registration_id,
        teamId: row.team_id,
        participantId: row.leader_participant_id,
        registrationCode: regCode,
        teamName: row.team_name,
        leaderName: row.leader_name,
        leaderEmail: row.leader_email,
        paymentId,
      };
    });

    if (!result.alreadyConfirmed) {
      sendRegistrationConfirmationEmail({
        toEmail: result.leaderEmail,
        leaderName: result.leaderName,
        teamName: result.teamName,
        registrationCode: result.registrationCode,
        paymentId: result.paymentId,
        amountInr: env.registrationFeeInr,
      }).catch(() => {});
    }

    const token = signParticipantToken({
      participantId: result.participantId,
      registrationId: result.registrationId,
      teamId: result.teamId,
    });

    res.json({
      data: {
        verified: true,
        registrationCode: result.registrationCode,
        teamName: result.teamName,
        leaderEmail: result.leaderEmail,
        paymentId: result.paymentId,
        token,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function markPaymentFailed(req, res, next) {
  try {
    const orderId = String(req.body?.razorpay_order_id || '').trim();
    const reason = String(req.body?.reason || 'Payment failed').slice(0, 480);

    if (!orderId) {
      return res.json({ data: { updated: false } });
    }

    await withTransaction(async (conn) => {
      const [rows] = await conn.execute(
        `SELECT p.id, p.registration_id, r.payment_status
         FROM payments p
         INNER JOIN registrations r ON r.id = p.registration_id
         WHERE p.razorpay_order_id = ?
         LIMIT 1 FOR UPDATE`,
        [orderId]
      );
      if (!rows.length) return;
      if (rows[0].payment_status === 'paid') return;

      await conn.execute(
        `UPDATE payments SET status = 'failed', failure_reason = ? WHERE id = ? AND status != 'captured'`,
        [reason, rows[0].id]
      );
      await conn.execute(
        `UPDATE registrations SET payment_status = 'failed' WHERE id = ? AND payment_status = 'pending'`,
        [rows[0].registration_id]
      );
    });

    res.json({ data: { updated: true } });
  } catch (err) {
    next(err);
  }
}

