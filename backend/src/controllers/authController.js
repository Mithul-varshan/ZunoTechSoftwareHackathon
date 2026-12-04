import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { pool } from '../config/database.js';
import { signAdminToken, signParticipantToken } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

const participantLoginSchema = z.object({
  identifier: z.string().trim().min(3, 'Email or Registration ID is required.'),
  password: z.string().min(1, 'Password is required.'),
});

const adminLoginSchema = z.object({
  email: z.string().trim().email('Valid email is required.'),
  password: z.string().min(1, 'Password is required.'),
});

export async function loginParticipant(req, res, next) {
  try {
    const parsed = participantLoginSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(parsed.error.issues[0]?.message || 'Invalid credentials.', 400);
    }

    const identifier = parsed.data.identifier.trim();
    const password = parsed.data.password;

    const [rows] = await pool.execute(
      `SELECT p.id AS participant_id, p.email, p.full_name, p.password_hash,
              t.id AS team_id, t.team_name,
              r.id AS registration_id, r.registration_code, r.payment_status
       FROM participants p
       INNER JOIN teams t ON t.leader_participant_id = p.id
       INNER JOIN registrations r ON r.team_id = t.id
       WHERE LOWER(p.email) = LOWER(?) OR UPPER(r.registration_code) = UPPER(?)
       LIMIT 1`,
      [identifier, identifier]
    );

    if (!rows.length) {
      throw new AppError('Invalid email/registration ID or password.', 401);
    }

    const record = rows[0];
    const passwordOk = await bcrypt.compare(password, record.password_hash);
    if (!passwordOk) {
      throw new AppError('Invalid email/registration ID or password.', 401);
    }

    if (record.payment_status !== 'paid') {
      throw new AppError(
        'Your team registration payment is not confirmed yet. Complete payment to unlock the Participant Dashboard.',
        403
      );
    }

    const token = signParticipantToken({
      participantId: record.participant_id,
      registrationId: record.registration_id,
      teamId: record.team_id,
    });

    res.json({
      data: {
        token,
        participant: {
          id: record.participant_id,
          fullName: record.full_name,
          email: record.email,
          registrationCode: record.registration_code,
          teamName: record.team_name,
        },
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function loginAdmin(req, res, next) {
  try {
    const parsed = adminLoginSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(parsed.error.issues[0]?.message || 'Invalid login payload.', 400);
    }

    const email = parsed.data.email.toLowerCase();
    const [rows] = await pool.execute(
      'SELECT id, name, email, password_hash, role, is_active FROM admins WHERE email = ? LIMIT 1',
      [email]
    );

    if (!rows.length) {
      throw new AppError('Invalid admin email or password.', 401);
    }

    const admin = rows[0];
    if (!admin.is_active) {
      throw new AppError('Admin account is disabled.', 403);
    }

    const passwordOk = await bcrypt.compare(parsed.data.password, admin.password_hash);
    if (!passwordOk) {
      throw new AppError('Invalid admin email or password.', 401);
    }

    await pool.execute('UPDATE admins SET last_login_at = NOW() WHERE id = ?', [admin.id]);

    const token = signAdminToken({
      adminId: admin.id,
      role: admin.role,
    });

    res.json({
      data: {
        token,
        admin: {
          id: admin.id,
          name: admin.name,
          email: admin.email,
          role: admin.role,
        },
      },
    });
  } catch (err) {
    next(err);
  }
}

