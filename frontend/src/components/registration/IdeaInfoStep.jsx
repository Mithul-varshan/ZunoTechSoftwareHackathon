const DOMAINS = [
  'AI & Machine Learning',
  'FinTech',
  'HealthTech',
  'EdTech',
  'SaaS & Developer Tools',
  'Sustainability & CleanTech',
  'Cybersecurity',
  'IoT & Hardware',
  'Open Innovation',
];

export default function IdeaInfoStep({ data, errors, onChange }) {
  function handleField(field) {
    return (e) => onChange(field, e.target.value);
  }

  return (
    <div className="reg-form-section">
      <div className="reg-form-section__head">
        <h2>Step 3: Idea Information</h2>
        <p>
          Share the core concept your team plans to build. You will submit your detailed Round 1
          pitch deck inside the Participant Dashboard once registration is confirmed.
        </p>
      </div>

      <div className="reg-grid-2">
        <div className="field-group">
          <label className="field-label" htmlFor="projectTitle">
            <span>Proposed Project Title <span className="field-required">*</span></span>
          </label>
          <input
            id="projectTitle"
            type="text"
            className={`field-input ${errors.projectTitle ? 'has-error' : ''}`}
            placeholder="e.g. GridSense AI"
            value={data.projectTitle}
            onChange={handleField('projectTitle')}
          />
          {errors.projectTitle && <span className="field-error">{errors.projectTitle}</span>}
        </div>

        <div className="field-group">
          <label className="field-label" htmlFor="domain">
            <span>Domain / Category <span className="field-required">*</span></span>
          </label>
          <select
            id="domain"
            className={`field-select ${errors.domain ? 'has-error' : ''}`}
            value={data.domain}
            onChange={handleField('domain')}
          >
            <option value="">Select domain</option>
            {DOMAINS.map((domain) => (
              <option key={domain} value={domain}>
                {domain}
              </option>
            ))}
          </select>
          {errors.domain && <span className="field-error">{errors.domain}</span>}
        </div>

        <div className="field-group reg-span-2">
          <label className="field-label" htmlFor="shortDescription">
            <span>Short Description <span className="field-required">*</span></span>
          </label>
          <textarea
            id="shortDescription"
            rows={2}
            className={`field-textarea ${errors.shortDescription ? 'has-error' : ''}`}
            placeholder="Concise one-paragraph summary of what your project does..."
            value={data.shortDescription}
            onChange={handleField('shortDescription')}
          />
          {errors.shortDescription && <span className="field-error">{errors.shortDescription}</span>}
        </div>

        <div className="field-group reg-span-2">
          <label className="field-label" htmlFor="problemStatement">
            <span>Problem Statement <span className="field-required">*</span></span>
          </label>
          <textarea
            id="problemStatement"
            rows={3}
            className={`field-textarea ${errors.problemStatement ? 'has-error' : ''}`}
            placeholder="What real-world problem are you solving, and who experiences it?"
            value={data.problemStatement}
            onChange={handleField('problemStatement')}
          />
          {errors.problemStatement && <span className="field-error">{errors.problemStatement}</span>}
        </div>

        <div className="field-group reg-span-2">
          <label className="field-label" htmlFor="proposedSolution">
            <span>Proposed Solution <span className="field-required">*</span></span>
          </label>
          <textarea
            id="proposedSolution"
            rows={3}
            className={`field-textarea ${errors.proposedSolution ? 'has-error' : ''}`}
            placeholder="Explain your technical approach, key features, and expected impact..."
            value={data.proposedSolution}
            onChange={handleField('proposedSolution')}
          />
          {errors.proposedSolution && <span className="field-error">{errors.proposedSolution}</span>}
        </div>
      </div>
    </div>
  );
}

