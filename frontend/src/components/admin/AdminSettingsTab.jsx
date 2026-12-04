import { useEffect, useState } from 'react';
import { Save, Trash2, PlusCircle } from 'lucide-react';
import { apiRequest } from '../../services/api';

function toDatetimeLocal(isoOrSql) {
  if (!isoOrSql) return '';
  const d = new Date(isoOrSql);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export default function AdminSettingsTab({
  rounds,
  announcements,
  prizes,
  settings,
  onRefresh,
}) {
  const [roundDrafts, setRoundDrafts] = useState([]);
  const [annForm, setAnnForm] = useState({ title: '', message: '', targetRound: '', isPinned: false });
  const [prizeForm, setPrizeForm] = useState({ title: '', amountInr: '', label: '', description: '' });
  const [contactDraft, setContactDraft] = useState(settings?.contact || { socials: {} });
  const [faqsDraft, setFaqsDraft] = useState(settings?.faqs || []);
  const [prizePoolDraft, setPrizePoolDraft] = useState(settings?.prizePool || {});
  const [regDraft, setRegDraft] = useState(
    settings?.registration || { feeInr: 500, minTeamSize: 1, maxTeamSize: 5, isRegistrationOpen: true }
  );
  const [policiesDraft, setPoliciesDraft] = useState(settings?.policies || {});
  const [statusNote, setStatusNote] = useState('');

  useEffect(() => {
    setRoundDrafts(
      rounds.map((r) => ({
        ...r,
        startDateLocal: toDatetimeLocal(r.start_date),
        deadlineLocal: toDatetimeLocal(r.submission_deadline),
        weightsJson: JSON.stringify(r.scoring_weights || [], null, 2),
      }))
    );
  }, [rounds]);

  useEffect(() => {
    if (settings?.contact) setContactDraft(settings.contact);
    if (Array.isArray(settings?.faqs)) setFaqsDraft(settings.faqs);
    if (settings?.prizePool) setPrizePoolDraft(settings.prizePool);
    if (settings?.registration) setRegDraft(settings.registration);
    if (settings?.policies) setPoliciesDraft(settings.policies);
  }, [settings]);

  function notify(msg) {
    setStatusNote(msg);
    setTimeout(() => setStatusNote(''), 3000);
  }

  async function saveRound(draft) {
    let parsedWeights = draft.scoring_weights;
    try {
      parsedWeights = JSON.parse(draft.weightsJson);
    } catch {
      notify(`Invalid JSON in Round ${draft.round_number} scoring weights.`);
      return;
    }

    await apiRequest(`/admin/rounds/${draft.round_number}`, {
      method: 'PUT',
      tokenKey: 'zt_admin_token',
      body: {
        startDate: draft.startDateLocal ? new Date(draft.startDateLocal).toISOString().slice(0, 19).replace('T', ' ') : null,
        submissionDeadline: draft.deadlineLocal ? new Date(draft.deadlineLocal).toISOString().slice(0, 19).replace('T', ' ') : null,
        scheduleStatus: draft.schedule_status || '',
        isSubmissionOpen: Boolean(draft.is_submission_open),
        allowResubmission: Boolean(draft.allow_resubmission),
        scoringWeights: parsedWeights,
      },
    });
    notify(`Round ${draft.round_number} configuration saved.`);
    onRefresh();
  }

  async function addAnnouncement(e) {
    e.preventDefault();
    await apiRequest('/admin/announcements', {
      method: 'POST',
      tokenKey: 'zt_admin_token',
      body: {
        ...annForm,
        targetRound: annForm.targetRound ? Number(annForm.targetRound) : null,
      },
    });
    setAnnForm({ title: '', message: '', targetRound: '', isPinned: false });
    notify('Announcement published.');
    onRefresh();
  }

  async function deleteAnnouncement(id) {
    await apiRequest(`/admin/announcements/${id}`, {
      method: 'DELETE',
      tokenKey: 'zt_admin_token',
    });
    onRefresh();
  }

  async function addPrize(e) {
    e.preventDefault();
    await apiRequest('/admin/prizes', {
      method: 'POST',
      tokenKey: 'zt_admin_token',
      body: {
        title: prizeForm.title,
        amountInr: prizeForm.amountInr ? Number(prizeForm.amountInr) : null,
        label: prizeForm.label,
        description: prizeForm.description,
      },
    });
    setPrizeForm({ title: '', amountInr: '', label: '', description: '' });
    notify('Prize distribution tier added.');
    onRefresh();
  }

  async function deletePrize(id) {
    await apiRequest(`/admin/prizes/${id}`, {
      method: 'DELETE',
      tokenKey: 'zt_admin_token',
    });
    onRefresh();
  }

  async function saveSetting(key, value, label) {
    await apiRequest(`/admin/settings/${key}`, {
      method: 'PUT',
      tokenKey: 'zt_admin_token',
      body: { value },
    });
    notify(`${label} updated.`);
    onRefresh();
  }

  return (
    <div className="admin-stack">
      {statusNote && (
        <div className="dash-alert-ok" role="status">
          {statusNote}
        </div>
      )}

      {/* Rounds & Scoring Weights Configuration */}
      <section className="glass-panel admin-section-card">
        <h2>Round Schedule, Submissions &amp; Scoring Weights</h2>
        {roundDrafts.map((draft, idx) => (
          <div key={draft.round_number} className="admin-sub-box">
            <div className="admin-toolbar" style={{ marginBottom: '0.85rem' }}>
              <strong>
                {draft.code}: {draft.name}
              </strong>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => saveRound(draft)}
              >
                <Save size={14} />
                Save Round {draft.round_number}
              </button>
            </div>

            <div className="admin-filters">
              <div className="field-group">
                <label className="field-label">Start Date</label>
                <input
                  type="datetime-local"
                  className="field-input"
                  value={draft.startDateLocal}
                  onChange={(e) =>
                    setRoundDrafts((prev) =>
                      prev.map((r, i) =>
                        i === idx ? { ...r, startDateLocal: e.target.value } : r
                      )
                    )
                  }
                />
              </div>

              <div className="field-group">
                <label className="field-label">Submission Deadline</label>
                <input
                  type="datetime-local"
                  className="field-input"
                  value={draft.deadlineLocal}
                  onChange={(e) =>
                    setRoundDrafts((prev) =>
                      prev.map((r, i) =>
                        i === idx ? { ...r, deadlineLocal: e.target.value } : r
                      )
                    )
                  }
                />
              </div>

              <div className="field-group">
                <label className="field-label">Schedule Display Label</label>
                <input
                  type="text"
                  className="field-input"
                  value={draft.schedule_status || ''}
                  onChange={(e) =>
                    setRoundDrafts((prev) =>
                      prev.map((r, i) =>
                        i === idx ? { ...r, schedule_status: e.target.value } : r
                      )
                    )
                  }
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1.5rem', margin: '0.85rem 0' }}>
              <label className="reg-terms-check">
                <input
                  type="checkbox"
                  checked={Boolean(draft.is_submission_open)}
                  onChange={(e) =>
                    setRoundDrafts((prev) =>
                      prev.map((r, i) =>
                        i === idx ? { ...r, is_submission_open: e.target.checked } : r
                      )
                    )
                  }
                />
                <span>Enable Submissions</span>
              </label>

              <label className="reg-terms-check">
                <input
                  type="checkbox"
                  checked={Boolean(draft.allow_resubmission)}
                  onChange={(e) =>
                    setRoundDrafts((prev) =>
                      prev.map((r, i) =>
                        i === idx ? { ...r, allow_resubmission: e.target.checked } : r
                      )
                    )
                  }
                />
                <span>Allow Replacing Submission Before Deadline</span>
              </label>
            </div>

            <div className="field-group">
              <label className="field-label">Configurable Scoring Weights (JSON)</label>
              <textarea
                rows={4}
                className="field-textarea font-mono"
                style={{ fontSize: '0.78rem' }}
                value={draft.weightsJson}
                onChange={(e) =>
                  setRoundDrafts((prev) =>
                    prev.map((r, i) => (i === idx ? { ...r, weightsJson: e.target.value } : r))
                  )
                }
              />
            </div>
          </div>
        ))}
      </section>

      {/* Announcements */}
      <section className="glass-panel admin-section-card">
        <h2>Publish Announcements</h2>
        <form className="admin-stack" style={{ marginBottom: '1.25rem' }} onSubmit={addAnnouncement}>
          <div className="admin-filters">
            <input
              type="text"
              className="field-input"
              placeholder="Announcement Title"
              value={annForm.title}
              onChange={(e) => setAnnForm((p) => ({ ...p, title: e.target.value }))}
              required
            />
            <select
              className="field-select"
              value={annForm.targetRound}
              onChange={(e) => setAnnForm((p) => ({ ...p, targetRound: e.target.value }))}
            >
              <option value="">All Teams</option>
              <option value="1">Round 1</option>
              <option value="2">Round 2</option>
              <option value="3">Round 3</option>
            </select>
          </div>
          <textarea
            rows={2}
            className="field-textarea"
            placeholder="Announcement message for participants..."
            value={annForm.message}
            onChange={(e) => setAnnForm((p) => ({ ...p, message: e.target.value }))}
            required
          />
          <button type="submit" className="btn btn-primary btn-sm" style={{ alignSelf: 'flex-start' }}>
            <PlusCircle size={15} />
            Publish Announcement
          </button>
        </form>

        {announcements.map((a) => (
          <div key={a.id} className="admin-list-row">
            <div>
              <strong>{a.title}</strong>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>{a.message}</p>
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              style={{ color: '#FDA4AF' }}
              onClick={() => deleteAnnouncement(a.id)}
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </section>

      {/* Prize Distribution Configuration */}
      <section className="glass-panel admin-section-card">
        <h2>Prize Distribution Configuration</h2>
        <div className="field-group" style={{ marginBottom: '1rem' }}>
          <label className="field-label">Prize Pool Disclosure Text</label>
          <textarea
            rows={2}
            className="field-textarea"
            value={prizePoolDraft.disclosure || ''}
            onChange={(e) => setPrizePoolDraft((p) => ({ ...p, disclosure: e.target.value }))}
          />
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ alignSelf: 'flex-start', marginTop: 6 }}
            onClick={() => saveSetting('prizePool', prizePoolDraft, 'Prize disclosure')}
          >
            <Save size={14} />
            Save Disclosure
          </button>
        </div>

        <form className="admin-inline-form" onSubmit={addPrize}>
          <input
            type="text"
            className="field-input"
            placeholder="Prize Tier Title (e.g. Winner)"
            value={prizeForm.title}
            onChange={(e) => setPrizeForm((p) => ({ ...p, title: e.target.value }))}
            required
          />
          <input
            type="number"
            className="field-input"
            placeholder="Amount INR"
            value={prizeForm.amountInr}
            onChange={(e) => setPrizeForm((p) => ({ ...p, amountInr: e.target.value }))}
          />
          <input
            type="text"
            className="field-input"
            placeholder="Description / Conditions"
            value={prizeForm.description}
            onChange={(e) => setPrizeForm((p) => ({ ...p, description: e.target.value }))}
          />
          <button type="submit" className="btn btn-primary btn-sm">
            <PlusCircle size={15} />
            Add Tier
          </button>
        </form>

        {prizes.map((p) => (
          <div key={p.id} className="admin-list-row">
            <div>
              <strong>{p.title}</strong> —{' '}
              <span className="font-mono">
                {p.amount_inr ? `₹${Number(p.amount_inr).toLocaleString('en-IN')}` : p.label}
              </span>
              {p.description && (
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  {p.description}
                </div>
              )}
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              style={{ color: '#FDA4AF' }}
              onClick={() => deletePrize(p.id)}
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </section>

      {/* Contact & FAQs */}
      <section className="glass-panel admin-section-card">
        <h2>Registration Window &amp; Contact Channels</h2>
        <div style={{ marginBottom: '1rem' }}>
          <label className="reg-terms-check">
            <input
              type="checkbox"
              checked={regDraft.isRegistrationOpen !== false}
              onChange={(e) =>
                setRegDraft((p) => ({ ...p, isRegistrationOpen: e.target.checked }))
              }
            />
            <span>Accepting New Team Registrations</span>
          </label>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ marginTop: '0.6rem' }}
            onClick={() => saveSetting('registration', regDraft, 'Registration status')}
          >
            <Save size={14} />
            Save Registration Status
          </button>
        </div>

        <div className="admin-filters" style={{ marginBottom: '1rem' }}>
          <input
            type="email"
            className="field-input"
            placeholder="Official Contact Email"
            value={contactDraft.email || ''}
            onChange={(e) => setContactDraft((p) => ({ ...p, email: e.target.value }))}
          />
          <input
            type="text"
            className="field-input"
            placeholder="Contact Phone"
            value={contactDraft.phone || ''}
            onChange={(e) => setContactDraft((p) => ({ ...p, phone: e.target.value }))}
          />
          <input
            type="text"
            className="field-input"
            placeholder="City / Address"
            value={contactDraft.location || ''}
            onChange={(e) => setContactDraft((p) => ({ ...p, location: e.target.value }))}
          />
          <input
            type="url"
            className="field-input"
            placeholder="Official Website URL"
            value={contactDraft.socials?.website || ''}
            onChange={(e) =>
              setContactDraft((p) => ({
                ...p,
                socials: { ...(p.socials || {}), website: e.target.value },
              }))
            }
          />
          <input
            type="url"
            className="field-input"
            placeholder="LinkedIn URL"
            value={contactDraft.socials?.linkedin || ''}
            onChange={(e) =>
              setContactDraft((p) => ({
                ...p,
                socials: { ...(p.socials || {}), linkedin: e.target.value },
              }))
            }
          />
          <input
            type="url"
            className="field-input"
            placeholder="X / Twitter URL"
            value={contactDraft.socials?.twitter || ''}
            onChange={(e) =>
              setContactDraft((p) => ({
                ...p,
                socials: { ...(p.socials || {}), twitter: e.target.value },
              }))
            }
          />
          <input
            type="url"
            className="field-input"
            placeholder="Instagram URL"
            value={contactDraft.socials?.instagram || ''}
            onChange={(e) =>
              setContactDraft((p) => ({
                ...p,
                socials: { ...(p.socials || {}), instagram: e.target.value },
              }))
            }
          />
          <input
            type="url"
            className="field-input"
            placeholder="GitHub URL"
            value={contactDraft.socials?.github || ''}
            onChange={(e) =>
              setContactDraft((p) => ({
                ...p,
                socials: { ...(p.socials || {}), github: e.target.value },
              }))
            }
          />
        </div>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => saveSetting('contact', contactDraft, 'Contact details')}
        >
          <Save size={14} />
          Save Contact Info
        </button>
      </section>

      <section className="glass-panel admin-section-card">
        <div className="admin-toolbar" style={{ marginBottom: '1rem' }}>
          <h2>Legal &amp; Event Policies</h2>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => saveSetting('policies', policiesDraft, 'Policies')}
          >
            <Save size={14} />
            Save All Policies
          </button>
        </div>

        {['privacy', 'terms', 'refund', 'prize-distribution'].map((key) => {
          const item = policiesDraft[key] || { title: key, content: '' };
          return (
            <div key={key} className="admin-sub-box">
              <input
                type="text"
                className="field-input"
                style={{ marginBottom: '0.5rem', fontWeight: 600 }}
                value={item.title || ''}
                onChange={(e) =>
                  setPoliciesDraft((prev) => ({
                    ...prev,
                    [key]: { ...item, title: e.target.value },
                  }))
                }
              />
              <textarea
                rows={3}
                className="field-textarea"
                value={item.content || ''}
                onChange={(e) =>
                  setPoliciesDraft((prev) => ({
                    ...prev,
                    [key]: { ...item, content: e.target.value },
                  }))
                }
              />
            </div>
          );
        })}
      </section>

      <section className="glass-panel admin-section-card">
        <div className="admin-toolbar" style={{ marginBottom: '1rem' }}>
          <h2>Manage FAQ Answers</h2>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => saveSetting('faqs', faqsDraft, 'FAQs')}
          >
            <Save size={14} />
            Save All FAQs
          </button>
        </div>

        {faqsDraft.map((faq, idx) => (
          <div key={faq.id || idx} className="admin-sub-box">
            <input
              type="text"
              className="field-input"
              style={{ marginBottom: '0.5rem', fontWeight: 600 }}
              value={faq.question}
              onChange={(e) =>
                setFaqsDraft((prev) =>
                  prev.map((item, i) => (i === idx ? { ...item, question: e.target.value } : item))
                )
              }
            />
            <textarea
              rows={2}
              className="field-textarea"
              value={faq.answer}
              onChange={(e) =>
                setFaqsDraft((prev) =>
                  prev.map((item, i) => (i === idx ? { ...item, answer: e.target.value } : item))
                )
              }
            />
          </div>
        ))}
      </section>
    </div>
  );
}

