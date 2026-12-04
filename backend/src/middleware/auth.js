import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { pool } from '../config/database.js';

export function signParticipantToken(payload) {
  return jwt.sign(
    { ...payload, tokenType: 'participant' },
    env.jwt.participantSecret,
    { expiresIn: env.jwt.expiresIn }
  );
}

export function signAdminToken(payload) {
  return jwt.sign(
    { ...payload, tokenType: 'admin' },
    env.jwt.adminSecret,
    { expiresIn: env.jwt.expiresIn }
  );
}

export async function authenticateParticipant(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    if (!header.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Participant authentication required.' });
    }
    const token = header.slice(7).trim();
    const decoded = jwt.verify(token, env.jwt.participantSecret);
    if (decoded.tokenType !== 'participant' || !decoded.participantId) {
      return res.status(403).json({ message: 'Invalid participant token.' });
    }

    const [rows] = await pool.execute(
      'SELECT id, email, full_name FROM participants WHERE id = ? LIMIT 1',
      [decoded.participantId]
    );
    if (!rows.length) {
      return res.status(401).json({ message: 'Participant account not found.' });
    }

    req.participant = {
      id: rows[0].id,
      email: rows[0].email,
      fullName: rows[0].full_name,
      registrationId: decoded.registrationId || null,
    };
    next();
  } catch {
    return res.status(401).json({ message: 'Session expired or invalid token.' });
  }
}

export async function authenticateAdmin(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    if (!header.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Admin authentication required.' });
    }
    const token = header.slice(7).trim();
    const decoded = jwt.verify(token, env.jwt.adminSecret);
    if (decoded.tokenType !== 'admin' || !decoded.adminId) {
      return res.status(403).json({ message: 'Invalid admin token.' });
    }

    const [rows] = await pool.execute(
      'SELECT id, name, email, role, is_active FROM admins WHERE id = ? LIMIT 1',
      [decoded.adminId]
    );
    if (!rows.length || !rows[0].is_active) {
      return res.status(403).json({ message: 'Admin account disabled or not found.' });
    }

    req.admin = {
      id: rows[0].id,
      name: rows[0].name,
      email: rows[0].email,
      role: rows[0].role,
    };
    next();
  } catch {
    return res.status(401).json({ message: 'Admin session expired or invalid token.' });
  }
}

