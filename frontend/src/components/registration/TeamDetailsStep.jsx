const YEAR_OPTIONS = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th Year',
  'Final Year / Postgrad',
  'Recent Graduate / Working Professional',
];

export default function TeamDetailsStep({ data, errors, onChange }) {
  function handleField(field) {
    return (e) => onChange(field, e.target.value);
  }

  return (
    <div className="reg-form-section">
      <div className="reg-form-section__head">
        <h2>Step 1: Team &amp; Leader Details</h2>
        <p>
          Every team must designate one team leader. Your email and portal password will be used to
          access the Participant Dashboard once payment is verified.
        </p>
      </div>

      <div className="reg-grid-2">
        <div className="field-group reg-span-2">
          <label className="field-label" htmlFor="teamName">
            <span>Team Name <span className="field-required">*</span></span>
          </label>
          <input
            id="teamName"
            type="text"
            className={`field-input ${errors.teamName ? 'has-error' : ''}`}
            placeholder="e.g. Quantum Builders"
            value={data.teamName}
            onChange={handleField('teamName')}
          />
          {errors.teamName && <span className="field-error">{errors.teamName}</span>}
        </div>

        <div className="field-group">
          <label className="field-label" htmlFor="leaderName">
            <span>Team Leader Full Name <span className="field-required">*</span></span>
          </label>
          <input
            id="leaderName"
            type="text"
            className={`field-input ${errors.leaderName ? 'has-error' : ''}`}
            placeholder="Full name"
            value={data.leaderName}
            onChange={handleField('leaderName')}
          />
          {errors.leaderName && <span className="field-error">{errors.leaderName}</span>}
        </div>

        <div className="field-group">
          <label className="field-label" htmlFor="leaderEmail">
            <span>Team Leader Email <span className="field-required">*</span></span>
          </label>
          <input
            id="leaderEmail"
            type="email"
            className={`field-input ${errors.leaderEmail ? 'has-error' : ''}`}
            placeholder="leader@college.edu"
            value={data.leaderEmail}
            onChange={handleField('leaderEmail')}
          />
          {errors.leaderEmail && <span className="field-error">{errors.leaderEmail}</span>}
        </div>

        <div className="field-group">
          <label className="field-label" htmlFor="phone">
            <span>Phone Number <span className="field-required">*</span></span>
          </label>
          <input
            id="phone"
            type="tel"
            className={`field-input ${errors.phone ? 'has-error' : ''}`}
            placeholder="10-digit mobile number"
            value={data.phone}
            onChange={handleField('phone')}
          />
          {errors.phone && <span className="field-error">{errors.phone}</span>}
        </div>

        <div className="field-group">
          <label className="field-label" htmlFor="college">
            <span>College / Institution Name <span className="field-required">*</span></span>
          </label>
          <input
            id="college"
            type="text"
            className={`field-input ${errors.college ? 'has-error' : ''}`}
            placeholder="Institution name"
            value={data.college}
            onChange={handleField('college')}
          />
          {errors.college && <span className="field-error">{errors.college}</span>}
        </div>

        <div className="field-group">
          <label className="field-label" htmlFor="department">
            <span>Department <span className="field-required">*</span></span>
          </label>
          <input
            id="department"
            type="text"
            className={`field-input ${errors.department ? 'has-error' : ''}`}
            placeholder="e.g. Computer Science & Engineering"
            value={data.department}
            onChange={handleField('department')}
          />
          {errors.department && <span className="field-error">{errors.department}</span>}
        </div>

        <div className="field-group">
          <label className="field-label" htmlFor="yearOfStudy">
            <span>Year of Study <span className="field-required">*</span></span>
          </label>
          <select
            id="yearOfStudy"
            className={`field-select ${errors.yearOfStudy ? 'has-error' : ''}`}
            value={data.yearOfStudy}
            onChange={handleField('yearOfStudy')}
          >
            <option value="">Select year / status</option>
            {YEAR_OPTIONS.map((yr) => (
              <option key={yr} value={yr}>
                {yr}
              </option>
            ))}
          </select>
          {errors.yearOfStudy && <span className="field-error">{errors.yearOfStudy}</span>}
        </div>

        <div className="field-group">
          <label className="field-label" htmlFor="city">
            <span>City <span className="field-required">*</span></span>
          </label>
          <input
            id="city"
            type="text"
            className={`field-input ${errors.city ? 'has-error' : ''}`}
            placeholder="e.g. Bengaluru"
            value={data.city}
            onChange={handleField('city')}
          />
          {errors.city && <span className="field-error">{errors.city}</span>}
        </div>

        <div className="field-group">
          <label className="field-label" htmlFor="state">
            <span>State <span className="field-required">*</span></span>
          </label>
          <input
            id="state"
            type="text"
            className={`field-input ${errors.state ? 'has-error' : ''}`}
            placeholder="e.g. Karnataka"
            value={data.state}
            onChange={handleField('state')}
          />
          {errors.state && <span className="field-error">{errors.state}</span>}
        </div>

        <div className="field-group">
          <label className="field-label" htmlFor="password">
            <span>Participant Portal Password <span className="field-required">*</span></span>
          </label>
          <input
            id="password"
            type="password"
            className={`field-input ${errors.password ? 'has-error' : ''}`}
            placeholder="Minimum 8 characters"
            value={data.password}
            onChange={handleField('password')}
          />
          {errors.password && <span className="field-error">{errors.password}</span>}
        </div>

        <div className="field-group">
          <label className="field-label" htmlFor="confirmPassword">
            <span>Confirm Portal Password <span className="field-required">*</span></span>
          </label>
          <input
            id="confirmPassword"
            type="password"
            className={`field-input ${errors.confirmPassword ? 'has-error' : ''}`}
            placeholder="Re-enter password"
            value={data.confirmPassword}
            onChange={handleField('confirmPassword')}
          />
          {errors.confirmPassword && <span className="field-error">{errors.confirmPassword}</span>}
        </div>
      </div>
    </div>
  );
}

