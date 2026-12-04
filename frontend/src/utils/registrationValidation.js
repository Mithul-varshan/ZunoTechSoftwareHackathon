const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[6-9]\d{9}$/;

export function normalizeEmail(value) {
  return String(value || '').trim().toLowerCase();
}

export function validateStep1(team) {
  const errors = {};

  if (!team.teamName?.trim() || team.teamName.trim().length < 2) {
    errors.teamName = 'Team name must be at least 2 characters.';
  }
  if (!team.leaderName?.trim() || team.leaderName.trim().length < 2) {
    errors.leaderName = 'Team leader full name is required.';
  }
  if (!EMAIL_REGEX.test(normalizeEmail(team.leaderEmail))) {
    errors.leaderEmail = 'Enter a valid team leader email address.';
  }
  const cleanPhone = String(team.phone || '').replace(/[\s\-+]/g, '').replace(/^91(?=\d{10}$)/, '');
  if (!PHONE_REGEX.test(cleanPhone)) {
    errors.phone = 'Enter a valid 10-digit Indian mobile number.';
  }
  if (!team.college?.trim()) {
    errors.college = 'College or institution name is required.';
  }
  if (!team.department?.trim()) {
    errors.department = 'Department is required.';
  }
  if (!team.yearOfStudy?.trim()) {
    errors.yearOfStudy = 'Year of study is required.';
  }
  if (!team.city?.trim()) {
    errors.city = 'City is required.';
  }
  if (!team.state?.trim()) {
    errors.state = 'State is required.';
  }
  if (!team.password || team.password.length < 8) {
    errors.password = 'Create a portal password of at least 8 characters.';
  }
  if (team.password !== team.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return errors;
}

export function validateStep2(leaderEmail, members) {
  const errors = {};
  const memberErrors = [];
  const seenEmails = new Set([normalizeEmail(leaderEmail)]);

  if (members.length > 4) {
    errors.form = 'Maximum 5 members allowed per team (including team leader).';
  }

  members.forEach((member, idx) => {
    const mErr = {};
    if (!member.fullName?.trim() || member.fullName.trim().length < 2) {
      mErr.fullName = 'Full name is required.';
    }
    const email = normalizeEmail(member.email);
    if (!EMAIL_REGEX.test(email)) {
      mErr.email = 'Valid email address is required.';
    } else if (seenEmails.has(email)) {
      mErr.email = 'Duplicate email within the same team is not allowed.';
    } else {
      seenEmails.add(email);
    }
    if (!member.college?.trim()) {
      mErr.college = 'College is required.';
    }
    if (!member.department?.trim()) {
      mErr.department = 'Department is required.';
    }
    if (!member.yearOfStudy?.trim()) {
      mErr.yearOfStudy = 'Year of study is required.';
    }
    if (Object.keys(mErr).length > 0) {
      memberErrors[idx] = mErr;
    }
  });

  if (memberErrors.some(Boolean)) {
    errors.members = memberErrors;
  }

  return errors;
}

export function validateStep3(idea) {
  const errors = {};

  if (!idea.projectTitle?.trim() || idea.projectTitle.trim().length < 3) {
    errors.projectTitle = 'Proposed project title must be at least 3 characters.';
  }
  if (!idea.problemStatement?.trim() || idea.problemStatement.trim().length < 20) {
    errors.problemStatement = 'Describe the problem statement (at least 20 characters).';
  }
  if (!idea.proposedSolution?.trim() || idea.proposedSolution.trim().length < 20) {
    errors.proposedSolution = 'Describe your proposed solution (at least 20 characters).';
  }
  if (!idea.domain?.trim()) {
    errors.domain = 'Select a domain or category.';
  }
  if (!idea.shortDescription?.trim() || idea.shortDescription.trim().length < 15) {
    errors.shortDescription = 'Provide a short summary (at least 15 characters).';
  }

  return errors;
}

