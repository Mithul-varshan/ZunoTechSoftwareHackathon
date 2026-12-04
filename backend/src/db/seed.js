import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import { pool } from '../config/database.js';
import { env } from '../config/env.js';

const __filename = fileURLToPath(import.meta.url);

const DEFAULT_ROUNDS = [
  {
    roundNumber: 1,
    code: 'ROUND 01',
    slug: 'idea-submission',
    name: 'Idea Submission',
    tagline: 'Think. Imagine. Pitch.',
    scheduleStatus: 'Schedule configurable via Admin Dashboard',
    isSubmissionOpen: 1,
    allowResubmission: 1,
    scoringWeights: [
      { key: 'innovation', label: 'Innovation', maxScore: 25 },
      { key: 'problemRelevance', label: 'Problem relevance', maxScore: 20 },
      { key: 'feasibility', label: 'Feasibility', maxScore: 20 },
      { key: 'impact', label: 'Impact', maxScore: 20 },
      { key: 'presentation', label: 'Presentation', maxScore: 15 },
    ],
  },
  {
    roundNumber: 2,
    code: 'ROUND 02',
    slug: 'prototype-development',
    name: 'Prototype Development',
    tagline: 'Build Your Vision.',
    scheduleStatus: 'Schedule configurable via Admin Dashboard',
    isSubmissionOpen: 0,
    allowResubmission: 1,
    scoringWeights: [
      { key: 'functionality', label: 'Functionality', maxScore: 25 },
      { key: 'technicalImplementation', label: 'Technical implementation', maxScore: 25 },
      { key: 'innovation', label: 'Innovation', maxScore: 20 },
      { key: 'userExperience', label: 'User experience', maxScore: 15 },
      { key: 'problemSolving', label: 'Problem-solving', maxScore: 15 },
    ],
  },
  {
    roundNumber: 3,
    code: 'ROUND 03',
    slug: 'final-evaluation',
    name: 'Final Development & Business Evaluation',
    tagline: 'Think Beyond the Prototype.',
    scheduleStatus: 'Schedule configurable via Admin Dashboard',
    isSubmissionOpen: 0,
    allowResubmission: 1,
    scoringWeights: [
      { key: 'productCompleteness', label: 'Product completeness', maxScore: 20 },
      { key: 'scalability', label: 'Scalability', maxScore: 20 },
      { key: 'businessModel', label: 'Business model', maxScore: 20 },
      { key: 'marketOpportunity', label: 'Market opportunity', maxScore: 15 },
      { key: 'technicalQuality', label: 'Technical quality', maxScore: 15 },
      { key: 'presentation', label: 'Presentation', maxScore: 10 },
    ],
  },
];

const DEFAULT_SETTINGS = {
  faqs: [
    {
      id: 'faq-1',
      question: 'Who can participate?',
      answer:
        'Official participant eligibility criteria are published by ZunoTech Software Solutions and configurable from the Admin Dashboard. Please review the official Terms and Conditions before registering.',
    },
    {
      id: 'faq-2',
      question: 'Can I participate individually?',
      answer:
        'Yes. Participants may register individually (minimum team size is 1 member) or form a team of up to 5 members. Every registration requires one designated team leader.',
    },
    {
      id: 'faq-3',
      question: 'What is the maximum team size?',
      answer:
        'A team can have a minimum of 1 member and a maximum of 5 members, including the team leader.',
    },
    {
      id: 'faq-4',
      question: 'Is the registration fee per person or per team?',
      answer:
        'The registration fee is ₹500 per team (not per individual member), regardless of whether your team has 1 member or up to 5 members.',
    },
    {
      id: 'faq-5',
      question: 'What should I submit in Round 1?',
      answer:
        'In Round 1 (Idea Submission), teams prepare and upload a PowerPoint/PDF presentation explaining the real-world problem identified, their proposed innovative solution, feasibility, impact, and technical approach.',
    },
    {
      id: 'faq-6',
      question: 'How will Round 2 work?',
      answer:
        'Shortlisted teams from Round 1 advance to Round 2 (Prototype Development), where they build a working prototype demonstrating core functionality and submit their demo link, source repository, and supporting technical documentation.',
    },
    {
      id: 'faq-7',
      question: 'What happens in the final round?',
      answer:
        'In Round 3 (Final Development & Business Evaluation), finalists present their completed solution along with its technical architecture, scalability, market opportunity, business model, and revenue strategy.',
    },
    {
      id: 'faq-8',
      question: 'How will teams be shortlisted?',
      answer:
        'Submissions are evaluated by the official review panel using the published round-specific scoring criteria in the evaluation system. Shortlisting updates are visible in the Participant Dashboard.',
    },
    {
      id: 'faq-9',
      question: 'What are the prize details?',
      answer:
        'The challenge features a prize pool of up to ₹1,00,000, subject to official event prize terms, eligibility compliance, and the organizer’s configured prize distribution policy.',
    },
    {
      id: 'faq-10',
      question: 'Is the registration fee refundable?',
      answer:
        'Please refer to the official Refund and Cancellation Policy configured by ZunoTech Software Solutions for applicable terms before completing payment.',
    },
    {
      id: 'faq-11',
      question: 'Will participants receive certificates?',
      answer:
        'Certificate issuance details and eligibility criteria are determined and announced by the organizer through official event communications and dashboard updates.',
    },
    {
      id: 'faq-12',
      question: 'How will participants receive updates?',
      answer:
        'Confirmed teams receive updates via official announcements inside the Participant Dashboard and through their registered team leader email address.',
    },
  ],
  contact: {
    email: '',
    phone: '',
    location: '',
    supportHours: '',
    socials: {
      website: '',
      linkedin: '',
      twitter: '',
      instagram: '',
      github: '',
    },
  },
  prizePool: {
    headline: 'UP TO ₹1,00,000',
    supportingText: 'Compete, innovate, and earn recognition for your ideas and execution.',
    disclosure:
      'Prize pool of up to ₹1,00,000 is subject to official event prize terms, eligibility verification, minimum participation thresholds, and final organizer distribution rules.',
  },
  registration: {
    feeInr: 500,
    minTeamSize: 1,
    maxTeamSize: 5,
    isRegistrationOpen: true,
  },
  policies: {
    privacy: {
      title: 'Privacy Policy',
      content:
        'ZunoTech Software Solutions collects team, participant, and project submission data solely for administering the ZunoTech Innovation Challenge. Payment transactions are processed securely through Razorpay; sensitive card or banking credentials are never stored on our servers.',
    },
    terms: {
      title: 'Terms and Conditions',
      content:
        'By registering for the ZunoTech Innovation Challenge, participants agree to submit original work, comply with team size limits (1 to 5 members), adhere to round submission rules, and abide by evaluation decisions made by ZunoTech Software Solutions.',
    },
    refund: {
      title: 'Refund and Cancellation Policy',
      content:
        'Please review the organizer-configured refund and cancellation terms prior to payment. All verified registration transactions are logged with a unique registration ID. For payment disputes or duplicate charge inquiries, contact the official support channel configured by the organizer.',
    },
    'prize-distribution': {
      title: 'Prize Distribution & Eligibility Policy',
      content:
        'The advertised prize pool of up to ₹1,00,000 is subject to official event terms, team eligibility verification, minimum submission quality standards, and the final prize breakdown published by ZunoTech Software Solutions via the Admin Dashboard.',
    },
  },
};

export async function runSeed() {
  const passwordHash = await bcrypt.hash(env.adminSeed.password, 12);
  await pool.execute(
    `INSERT INTO admins (name, email, password_hash, role, is_active)
     VALUES (?, ?, ?, 'super_admin', 1)
     ON DUPLICATE KEY UPDATE name = VALUES(name)`,
    [env.adminSeed.name, env.adminSeed.email.toLowerCase(), passwordHash]
  );

  for (const r of DEFAULT_ROUNDS) {
    await pool.execute(
      `INSERT INTO rounds (round_number, code, slug, name, tagline, schedule_status, is_submission_open, allow_resubmission, scoring_weights)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE code = VALUES(code)`,
      [
        r.roundNumber,
        r.code,
        r.slug,
        r.name,
        r.tagline,
        r.scheduleStatus,
        r.isSubmissionOpen,
        r.allowResubmission,
        JSON.stringify(r.scoringWeights),
      ]
    );
  }

  for (const [key, val] of Object.entries(DEFAULT_SETTINGS)) {
    await pool.execute(
      `INSERT IGNORE INTO site_settings (setting_key, setting_value) VALUES (?, ?)`,
      [key, JSON.stringify(val)]
    );
  }

  console.log('[seed] Admin, rounds, and default configurable settings initialized.');
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  runSeed()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[seed] Failed:', err.message);
      process.exit(1);
    });
}

