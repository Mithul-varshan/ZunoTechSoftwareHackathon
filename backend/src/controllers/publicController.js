import { pool } from '../config/database.js';
import { env } from '../config/env.js';

function parseJsonSafe(value, fallback) {
  if (value === null || value === undefined) return fallback;
  if (typeof value === 'object') return value;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

export async function getPublicConfig(req, res, next) {
  try {
    const [settingsRows] = await pool.query(
      'SELECT setting_key, setting_value FROM site_settings'
    );
    const settings = {};
    for (const row of settingsRows) {
      settings[row.setting_key] = parseJsonSafe(row.setting_value, {});
    }

    const [roundRows] = await pool.query(
      `SELECT round_number, code, slug, name, tagline, start_date, end_date,
              submission_deadline, schedule_status, is_submission_open,
              allow_resubmission, scoring_weights
       FROM rounds
       ORDER BY round_number ASC`
    );

    const [prizeRows] = await pool.query(
      `SELECT id, title, amount_inr, label, description, display_order, is_published
       FROM prize_distributions
       WHERE is_published = 1
       ORDER BY display_order ASC, id ASC`
    );

    const rounds = roundRows.map((r) => ({
      roundNumber: r.round_number,
      code: r.code,
      slug: r.slug,
      name: r.name,
      tagline: r.tagline,
      startDate: r.start_date,
      endDate: r.end_date,
      submissionDeadline: r.submission_deadline,
      scheduleStatus: r.schedule_status,
      isSubmissionOpen: Boolean(r.is_submission_open),
      allowResubmission: Boolean(r.allow_resubmission),
      scoringWeights: parseJsonSafe(r.scoring_weights, []),
    }));

    const distributions = prizeRows.map((p) => ({
      id: p.id,
      title: p.title,
      amountInr: p.amount_inr,
      label: p.label,
      description: p.description,
      isPublished: Boolean(p.is_published),
    }));

    res.json({
      data: {
        branding: {
          companyName: 'ZunoTech Software Solutions',
          eventTitle: 'ZunoTech Innovation Challenge',
          domain: 'hackathon.zunotechsoftware.com',
        },
        registration: {
          feeInr: env.registrationFeeInr,
          minTeamSize: 1,
          maxTeamSize: 5,
          ...(settings.registration || {}),
        },
        prizePool: {
          ...(settings.prizePool || {}),
          distributions,
        },
        rounds,
        faqs: Array.isArray(settings.faqs) ? settings.faqs : undefined,
        contact: settings.contact || undefined,
        policies: settings.policies || undefined,
      },
    });
  } catch (err) {
    next(err);
  }
}

