import { useState } from 'react';
import { Download, Award, ExternalLink, X } from 'lucide-react';
import { API_BASE, apiRequest } from '../../services/api';

export default function AdminSubmissionsTab({ submissions, rounds, onRefresh }) {
  const [roundFilter, setRoundFilter] = useState('');
  const [evaluating, setEvaluating] = useState(null);
  const [scores, setScores] = useState({});
  const [comments, setComments] = useState('');
  const [decision, setDecision] = useState('pending');
  const [saving, setSaving] = useState(false);

  const filtered = roundFilter
    ? submissions.filter((s) => Number(s.round_number) === Number(roundFilter))
    : submissions;

  function openEvaluate(sub) {
    const roundCfg = rounds.find((r) => Number(r.round_number) === Number(sub.round_number));
    const weights = roundCfg?.scoring_weights || [];
    const initialScores = {};
    for (const w of weights) {
      initialScores[w.key] = sub.criteria_scores?.[w.key] ?? 0;
    }
    setScores(initialScores);
    setComments(sub.reviewer_comments || '');
    setDecision(sub.decision || 'pending');
    setEvaluating({ sub, weights });
  }

  async function handleSaveEvaluation(e) {
    e.preventDefault();
    if (!evaluating) return;
    setSaving(true);
    try {
      const numericScores = {};
      for (const [k, v] of Object.entries(scores)) {
        numericScores[k] = Number(v || 0);
      }
      await apiRequest('/admin/evaluations', {
        method: 'POST',
        tokenKey: 'zt_admin_token',
        body: {
          submissionId: evaluating.sub.id,
          criteriaScores: numericScores,
          reviewerComments: comments,
          decision,
        },
      });
      setEvaluating(null);
      onRefresh();
    } finally {
      setSaving(false);
    }
  }

  async function downloadFile(submissionId, filename) {
    const token = localStorage.getItem('zt_admin_token');
    const res = await fetch(`${API_BASE}/admin/submissions/${submissionId}/download`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename || `submission-${submissionId}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  const runningTotal = Object.values(scores).reduce((sum, val) => sum + Number(val || 0), 0);
  const runningMax = evaluating
    ? evaluating.weights.reduce((sum, w) => sum + Number(w.maxScore || 0), 0)
    : 100;

  return (
    <div className="admin-stack">
      <section className="glass-panel admin-section-card">
        <div className="admin-toolbar">
          <h2>Submissions &amp; Evaluation</h2>
          <select
            className="field-select"
            style={{ maxWidth: 220 }}
            value={roundFilter}
            onChange={(e) => setRoundFilter(e.target.value)}
          >
            <option value="">All Rounds</option>
            <option value="1">Round 1 – Idea PPT</option>
            <option value="2">Round 2 – Prototype</option>
            <option value="3">Round 3 – Final</option>
          </select>
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Round</th>
                <th>Team &amp; Project</th>
                <th>Artifacts / Links</th>
                <th>Score</th>
                <th>Decision</th>
                <th>Evaluate</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                    No submissions uploaded yet.
                  </td>
                </tr>
              ) : (
                filtered.map((sub) => (
                  <tr key={sub.id}>
                    <td>
                      <span className="badge badge-blue">Round 0{sub.round_number}</span>
                      <div className="font-mono" style={{ fontSize: '0.72rem', marginTop: 4 }}>
                        v{sub.version}
                      </div>
                    </td>
                    <td>
                      <strong>{sub.team_name}</strong>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        {sub.registration_code} • {sub.project_title}
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                        {sub.file_original_name && (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => downloadFile(sub.id, sub.file_original_name)}
                          >
                            <Download size={13} />
                            File
                          </button>
                        )}
                        {sub.demo_url && (
                          <a
                            href={sub.demo_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-ghost btn-sm"
                          >
                            <ExternalLink size={13} /> Demo
                          </a>
                        )}
                        {sub.github_url && (
                          <a
                            href={sub.github_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-ghost btn-sm"
                          >
                            <ExternalLink size={13} /> GitHub
                          </a>
                        )}
                      </div>
                    </td>
                    <td className="font-mono">
                      {sub.total_score !== null && sub.total_score !== undefined
                        ? `${sub.total_score} / ${sub.max_score}`
                        : '—'}
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          sub.decision === 'shortlisted' || sub.decision === 'winner'
                            ? 'badge-emerald'
                            : sub.decision === 'rejected'
                            ? 'badge-rose'
                            : 'badge-neutral'
                        }`}
                      >
                        {sub.decision || 'pending'}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => openEvaluate(sub)}
                      >
                        <Award size={14} />
                        Score
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {evaluating && (
        <div className="admin-modal-backdrop" role="dialog" aria-modal="true">
          <form className="glass-panel admin-modal" onSubmit={handleSaveEvaluation}>
            <div className="admin-modal__head">
              <div>
                <span className="badge badge-blue">Round 0{evaluating.sub.round_number}</span>
                <h2 style={{ marginTop: 6 }}>Evaluate: {evaluating.sub.team_name}</h2>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setEvaluating(null)}
              >
                <X size={18} />
              </button>
            </div>

            {evaluating.sub.notes && (
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                <strong>Team Notes:</strong> {evaluating.sub.notes}
              </p>
            )}

            <div className="admin-score-grid">
              {evaluating.weights.map((w) => (
                <div key={w.key} className="field-group">
                  <label className="field-label">
                    <span>{w.label}</span>
                    <span className="font-mono">Max {w.maxScore}</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    max={w.maxScore}
                    step="0.5"
                    className="field-input"
                    value={scores[w.key] ?? 0}
                    onChange={(e) =>
                      setScores((prev) => ({ ...prev, [w.key]: e.target.value }))
                    }
                    required
                  />
                </div>
              ))}
            </div>

            <div className="admin-total-bar">
              <span>Total Score</span>
              <strong className="font-mono">
                {runningTotal} / {runningMax}
              </strong>
            </div>

            <div className="field-group" style={{ marginBottom: '1rem' }}>
              <label className="field-label">Shortlisting Decision</label>
              <select
                className="field-select"
                value={decision}
                onChange={(e) => setDecision(e.target.value)}
              >
                <option value="pending">Pending Review</option>
                <option value="shortlisted">
                  Shortlist (Advance Team to Next Round)
                </option>
                <option value="rejected">Reject</option>
                <option value="winner">Mark Final Winner</option>
              </select>
            </div>

            <div className="field-group" style={{ marginBottom: '1.25rem' }}>
              <label className="field-label">Reviewer Comments</label>
              <textarea
                rows={3}
                className="field-textarea"
                placeholder="Constructive evaluation feedback..."
                value={comments}
                onChange={(e) => setComments(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving Evaluation...' : 'Save Score & Decision'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

