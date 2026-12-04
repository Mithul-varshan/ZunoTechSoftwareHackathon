import { useState } from 'react';
import { Upload, Download, Lock, CheckCircle2, Loader2 } from 'lucide-react';
import { API_BASE, apiRequest } from '../../services/api';

export default function RoundSubmissionCard({
  round,
  registration,
  existingSubmission,
  onSubmitted,
}) {
  const [file, setFile] = useState(null);
  const [demoUrl, setDemoUrl] = useState(existingSubmission?.demoUrl || '');
  const [githubUrl, setGithubUrl] = useState(existingSubmission?.githubUrl || '');
  const [notes, setNotes] = useState(existingSubmission?.notes || '');
  const [businessSummary, setBusinessSummary] = useState(
    existingSubmission?.businessSummary || ''
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const eligibleForRound = registration.currentRound >= round.roundNumber;
  const isRejected = registration.stageStatus === 'rejected';
  const deadlinePassed =
    round.submissionDeadline && new Date(round.submissionDeadline).getTime() < Date.now();
  const canReplace = !existingSubmission || round.allowResubmission;
  const canSubmit =
    registration.paymentStatus === 'paid' &&
    eligibleForRound &&
    !isRejected &&
    round.isSubmissionOpen &&
    !deadlinePassed &&
    canReplace;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setSubmitting(true);

    try {
      const formData = new FormData();
      if (file) formData.append('file', file);
      if (demoUrl.trim()) formData.append('demoUrl', demoUrl.trim());
      if (githubUrl.trim()) formData.append('githubUrl', githubUrl.trim());
      if (notes.trim()) formData.append('notes', notes.trim());
      if (businessSummary.trim()) formData.append('businessSummary', businessSummary.trim());

      await apiRequest(`/participant/submissions/${round.roundNumber}`, {
        method: 'POST',
        body: formData,
        isFormData: true,
        tokenKey: 'zt_participant_token',
      });

      setFile(null);
      setSuccessMsg(`Round ${round.roundNumber} submission saved successfully.`);
      onSubmitted();
    } catch (err) {
      setError(err.message || 'Submission failed.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDownloadFile() {
    if (!existingSubmission?.id) return;
    const token = localStorage.getItem('zt_participant_token');
    const res = await fetch(
      `${API_BASE}/participant/submissions/${existingSubmission.id}/download`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = existingSubmission.fileName || `round-${round.roundNumber}-submission`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <article className="glass-panel dash-round-card">
      <div className="dash-round-card__head">
        <div>
          <span className="dash-round-code">{round.code}</span>
          <h3>{round.name}</h3>
          <p className="dash-round-tagline">{round.tagline}</p>
        </div>

        <div className="dash-round-badges">
          {existingSubmission ? (
            <span className="badge badge-emerald">
              <CheckCircle2 size={13} /> Submitted (v{existingSubmission.version})
            </span>
          ) : (
            <span className="badge badge-neutral">Not Submitted</span>
          )}
          <span
            className={`badge ${round.isSubmissionOpen ? 'badge-blue' : 'badge-neutral'}`}
          >
            {round.isSubmissionOpen ? 'Portal Open' : 'Portal Closed'}
          </span>
        </div>
      </div>

      <div className="dash-round-deadline">
        <span>
          Deadline:{' '}
          {round.submissionDeadline
            ? new Date(round.submissionDeadline).toLocaleString('en-IN')
            : round.scheduleStatus || 'To be announced by organizer'}
        </span>
      </div>

      {!eligibleForRound ? (
        <div className="dash-locked-note">
          <Lock size={16} />
          <span>
            This stage unlocks once your team is shortlisted for Round {round.roundNumber}.
          </span>
        </div>
      ) : (
        <form className="dash-sub-form" onSubmit={handleSubmit}>
          {(round.roundNumber === 1 || round.roundNumber === 3) && (
            <div className="field-group">
              <label className="field-label" htmlFor={`file-r${round.roundNumber}`}>
                {round.roundNumber === 1
                  ? 'Idea Presentation (PPT, PPTX, or PDF • Max 20MB)'
                  : 'Final Presentation (PPT, PPTX, or PDF • Max 20MB)'}
              </label>
              <input
                id={`file-r${round.roundNumber}`}
                type="file"
                accept=".ppt,.pptx,.pdf"
                className="field-input"
                disabled={!canSubmit}
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
            </div>
          )}

          {round.roundNumber === 2 && (
            <>
              <div className="dash-grid-2">
                <div className="field-group">
                  <label className="field-label" htmlFor="r2-demo">
                    Prototype / Live Demo URL
                  </label>
                  <input
                    id="r2-demo"
                    type="url"
                    className="field-input"
                    placeholder="https://your-demo-url.com"
                    disabled={!canSubmit}
                    value={demoUrl}
                    onChange={(e) => setDemoUrl(e.target.value)}
                  />
                </div>
                <div className="field-group">
                  <label className="field-label" htmlFor="r2-github">
                    GitHub Repository Link
                  </label>
                  <input
                    id="r2-github"
                    type="url"
                    className="field-input"
                    placeholder="https://github.com/team/repo"
                    disabled={!canSubmit}
                    value={githubUrl}
                    onChange={(e) => setGithubUrl(e.target.value)}
                  />
                </div>
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="file-r2">
                  Supporting Documents (PDF, PPTX, DOCX, ZIP • Max 20MB)
                </label>
                <input
                  id="file-r2"
                  type="file"
                  accept=".pdf,.ppt,.pptx,.doc,.docx,.zip"
                  className="field-input"
                  disabled={!canSubmit}
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                />
              </div>
            </>
          )}

          {round.roundNumber === 3 && (
            <>
              <div className="field-group">
                <label className="field-label" htmlFor="r3-demo">
                  Final Demo URL
                </label>
                <input
                  id="r3-demo"
                  type="url"
                  className="field-input"
                  placeholder="https://your-production-demo.com"
                  disabled={!canSubmit}
                  value={demoUrl}
                  onChange={(e) => setDemoUrl(e.target.value)}
                />
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="r3-biz">
                  Final Product &amp; Business Model Summary
                </label>
                <textarea
                  id="r3-biz"
                  rows={3}
                  className="field-textarea"
                  placeholder="Explain market opportunity, business model, scalability, and revenue strategy..."
                  disabled={!canSubmit}
                  value={businessSummary}
                  onChange={(e) => setBusinessSummary(e.target.value)}
                />
              </div>
            </>
          )}

          <div className="field-group">
            <label className="field-label" htmlFor={`notes-r${round.roundNumber}`}>
              Technical Notes / Description
            </label>
            <textarea
              id={`notes-r${round.roundNumber}`}
              rows={2}
              className="field-textarea"
              placeholder="Optional notes for reviewers..."
              disabled={!canSubmit}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          {existingSubmission?.fileName && (
            <div className="dash-uploaded-file">
              <span>Uploaded file: {existingSubmission.fileName}</span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleDownloadFile}
              >
                <Download size={14} />
                Download
              </button>
            </div>
          )}

          {error && <div className="reg-alert reg-alert--error">{error}</div>}
          {successMsg && (
            <div className="dash-alert-ok">
              <CheckCircle2 size={16} />
              <span>{successMsg}</span>
            </div>
          )}

          <button type="submit" className="btn btn-primary" disabled={!canSubmit || submitting}>
            {submitting ? <Loader2 size={16} className="spin" /> : <Upload size={16} />}
            {submitting
              ? 'Uploading...'
              : existingSubmission
              ? `Update Round ${round.roundNumber} Submission`
              : `Submit Round ${round.roundNumber}`}
          </button>
        </form>
      )}
    </article>
  );
}

