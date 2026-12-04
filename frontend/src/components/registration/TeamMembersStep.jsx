import { UserPlus, Trash2, Users, Crown } from 'lucide-react';

const YEAR_OPTIONS = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th Year',
  'Final Year / Postgrad',
  'Recent Graduate / Working Professional',
];

export default function TeamMembersStep({
  leader,
  members,
  errors,
  onAddMember,
  onRemoveMember,
  onUpdateMember,
}) {
  const totalCount = 1 + members.length;
  const maxReached = totalCount >= 5;

  return (
    <div className="reg-form-section">
      <div className="reg-form-section__head reg-members-head">
        <div>
          <h2>Step 2: Team Members</h2>
          <p>
            You may compete solo (1 member) or add up to 4 additional members for a maximum team
            size of 5. Duplicate emails within the same team are blocked.
          </p>
        </div>
        <div className="badge badge-blue" aria-live="polite">
          <Users size={14} />
          Team Size: {totalCount} / 5 Members
        </div>
      </div>

      {errors.form && (
        <div className="reg-alert reg-alert--error" style={{ marginBottom: '1.25rem' }}>
          {errors.form}
        </div>
      )}

      {/* Leader summary card */}
      <div className="reg-member-card reg-member-card--leader">
        <div className="reg-member-card__top">
          <div className="reg-member-card__title">
            <Crown size={16} color="#F59E0B" />
            <span>Member 1 (Team Leader): {leader.leaderName || 'Team Leader'}</span>
          </div>
          <span className="badge badge-amber">Team Leader</span>
        </div>
        <div className="reg-member-card__summary">
          <span>{leader.leaderEmail}</span>
          <span>•</span>
          <span>{leader.college}</span>
          <span>•</span>
          <span>
            {leader.department} ({leader.yearOfStudy})
          </span>
        </div>
      </div>

      {/* Additional Members */}
      {members.map((member, index) => {
        const mErr = errors.members?.[index] || {};
        return (
          <div key={index} className="reg-member-card">
            <div className="reg-member-card__top">
              <span className="reg-member-card__title">Member {index + 2}</span>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                style={{ color: '#FDA4AF' }}
                onClick={() => onRemoveMember(index)}
              >
                <Trash2 size={15} />
                Remove
              </button>
            </div>

            <div className="reg-grid-2">
              <div className="field-group">
                <label className="field-label" htmlFor={`m-name-${index}`}>
                  <span>Full Name <span className="field-required">*</span></span>
                </label>
                <input
                  id={`m-name-${index}`}
                  type="text"
                  className={`field-input ${mErr.fullName ? 'has-error' : ''}`}
                  placeholder="Member full name"
                  value={member.fullName}
                  onChange={(e) => onUpdateMember(index, 'fullName', e.target.value)}
                />
                {mErr.fullName && <span className="field-error">{mErr.fullName}</span>}
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor={`m-email-${index}`}>
                  <span>Email Address <span className="field-required">*</span></span>
                </label>
                <input
                  id={`m-email-${index}`}
                  type="email"
                  className={`field-input ${mErr.email ? 'has-error' : ''}`}
                  placeholder="member@college.edu"
                  value={member.email}
                  onChange={(e) => onUpdateMember(index, 'email', e.target.value)}
                />
                {mErr.email && <span className="field-error">{mErr.email}</span>}
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor={`m-college-${index}`}>
                  <span>College <span className="field-required">*</span></span>
                </label>
                <input
                  id={`m-college-${index}`}
                  type="text"
                  className={`field-input ${mErr.college ? 'has-error' : ''}`}
                  placeholder="Institution name"
                  value={member.college}
                  onChange={(e) => onUpdateMember(index, 'college', e.target.value)}
                />
                {mErr.college && <span className="field-error">{mErr.college}</span>}
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor={`m-dept-${index}`}>
                  <span>Department <span className="field-required">*</span></span>
                </label>
                <input
                  id={`m-dept-${index}`}
                  type="text"
                  className={`field-input ${mErr.department ? 'has-error' : ''}`}
                  placeholder="Department"
                  value={member.department}
                  onChange={(e) => onUpdateMember(index, 'department', e.target.value)}
                />
                {mErr.department && <span className="field-error">{mErr.department}</span>}
              </div>

              <div className="field-group reg-span-2">
                <label className="field-label" htmlFor={`m-year-${index}`}>
                  <span>Year of Study <span className="field-required">*</span></span>
                </label>
                <select
                  id={`m-year-${index}`}
                  className={`field-select ${mErr.yearOfStudy ? 'has-error' : ''}`}
                  value={member.yearOfStudy}
                  onChange={(e) => onUpdateMember(index, 'yearOfStudy', e.target.value)}
                >
                  <option value="">Select year / status</option>
                  {YEAR_OPTIONS.map((yr) => (
                    <option key={yr} value={yr}>
                      {yr}
                    </option>
                  ))}
                </select>
                {mErr.yearOfStudy && <span className="field-error">{mErr.yearOfStudy}</span>}
              </div>
            </div>
          </div>
        );
      })}

      <div style={{ marginTop: '1.25rem' }}>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onAddMember}
          disabled={maxReached}
        >
          <UserPlus size={17} />
          {maxReached ? 'Maximum 5 Members Reached' : 'Add Team Member'}
        </button>
      </div>
    </div>
  );
}

