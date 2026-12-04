import { useState } from 'react';
import { Download, Search, Eye, X } from 'lucide-react';
import { API_BASE, apiRequest } from '../../services/api';

export default function AdminTeamsTab({
  registrations,
  payments,
  filters,
  onFilterChange,
  onRefresh,
}) {
  const [selectedDetail, setSelectedDetail] = useState(null);
  const [stageForm, setStageForm] = useState({ currentRound: 1, stageStatus: 'registered' });

  async function handleExportCsv() {
    const token = localStorage.getItem('zt_admin_token');
    const res = await fetch(`${API_BASE}/admin/registrations/export/csv`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'zunotech-registrations.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  async function openDetail(registrationId) {
    const res = await apiRequest(`/admin/registrations/${registrationId}`, {
      tokenKey: 'zt_admin_token',
    });
    const detail = res.data || res;
    setSelectedDetail(detail);
    setStageForm({
      currentRound: detail.registration.current_round,
      stageStatus: detail.registration.stage_status,
    });
  }

  async function saveStageUpdate() {
    if (!selectedDetail) return;
    await apiRequest(`/admin/registrations/${selectedDetail.registration.registration_id}/stage`, {
      method: 'PATCH',
      tokenKey: 'zt_admin_token',
      body: stageForm,
    });
    await openDetail(selectedDetail.registration.registration_id);
    onRefresh();
  }

  async function updateGatewayFee(paymentId, currentFeePaise) {
    const val = window.prompt(
      'Enter Razorpay gateway fee in INR (e.g. 11.80):',
      String(Number(currentFeePaise || 0) / 100)
    );
    if (val === null) return;
    await apiRequest(`/admin/payments/${paymentId}`, {
      method: 'PATCH',
      tokenKey: 'zt_admin_token',
      body: { gatewayFeeInr: Number(val) },
    });
    onRefresh();
  }

  return (
    <div className="admin-stack">
      <section className="glass-panel admin-section-card">
        <div className="admin-toolbar">
          <div className="admin-filters">
            <div style={{ position: 'relative' }}>
              <Search
                size={15}
                style={{
                  position: 'absolute',
                  left: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                }}
              />
              <input
                type="text"
                className="field-input"
                style={{ paddingLeft: '2.2rem' }}
                placeholder="Search team name, Reg ID, email..."
                value={filters.search}
                onChange={(e) => onFilterChange('search', e.target.value)}
              />
            </div>

            <input
              type="text"
              className="field-input"
              placeholder="Filter by college..."
              value={filters.college}
              onChange={(e) => onFilterChange('college', e.target.value)}
            />

            <input
              type="text"
              className="field-input"
              placeholder="Filter by city / state..."
              value={filters.location}
              onChange={(e) => onFilterChange('location', e.target.value)}
            />

            <select
              className="field-select"
              value={filters.paymentStatus}
              onChange={(e) => onFilterChange('paymentStatus', e.target.value)}
            >
              <option value="">All Payment Statuses</option>
              <option value="paid">Paid</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
              <option value="refunded">Refunded</option>
            </select>
          </div>

          <button type="button" className="btn btn-secondary btn-sm" onClick={handleExportCsv}>
            <Download size={15} />
            Export CSV
          </button>
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Reg ID</th>
                <th>Team &amp; Leader</th>
                <th>College &amp; Location</th>
                <th>Size</th>
                <th>Payment</th>
                <th>Round / Stage</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {registrations.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                    No registrations match your filters.
                  </td>
                </tr>
              ) : (
                registrations.map((row) => (
                  <tr key={row.registration_id}>
                    <td className="font-mono">{row.registration_code || 'DRAFT'}</td>
                    <td>
                      <strong>{row.team_name}</strong>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                        {row.leader_name} • {row.leader_email}
                      </div>
                    </td>
                    <td>
                      <div>{row.college}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {row.city}, {row.state}
                      </div>
                    </td>
                    <td>{row.member_count}</td>
                    <td>
                      <span
                        className={`badge ${
                          row.payment_status === 'paid'
                            ? 'badge-emerald'
                            : row.payment_status === 'failed'
                            ? 'badge-rose'
                            : 'badge-amber'
                        }`}
                      >
                        {row.payment_status}
                      </span>
                    </td>
                    <td>
                      <span className="badge badge-blue">R{row.current_round}</span>{' '}
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                        {row.stage_status}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => openDetail(row.registration_id)}
                      >
                        <Eye size={14} />
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="glass-panel admin-section-card">
        <h2>Payments Ledger</h2>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Payment ID</th>
                <th>Team</th>
                <th>Amount</th>
                <th>Gateway Fee</th>
                <th>Status</th>
                <th>Adjust</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((p) => (
                <tr key={p.id}>
                  <td className="font-mono" style={{ fontSize: '0.78rem' }}>{p.razorpay_order_id}</td>
                  <td className="font-mono" style={{ fontSize: '0.78rem' }}>{p.razorpay_payment_id || '—'}</td>
                  <td>{p.team_name}</td>
                  <td className="font-mono">₹{(p.amount_paise / 100).toFixed(2)}</td>
                  <td className="font-mono">₹{(Number(p.gateway_fee_paise || 0) / 100).toFixed(2)}</td>
                  <td>
                    <span
                      className={`badge ${
                        p.status === 'captured'
                          ? 'badge-emerald'
                          : p.status === 'failed'
                          ? 'badge-rose'
                          : 'badge-amber'
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => updateGatewayFee(p.id, p.gateway_fee_paise)}
                    >
                      Set Fee
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {selectedDetail && (
        <div className="admin-modal-backdrop" role="dialog" aria-modal="true">
          <div className="glass-panel admin-modal">
            <div className="admin-modal__head">
              <div>
                <span className="font-mono" style={{ color: 'var(--accent-blue)', fontSize: '0.8rem' }}>
                  {selectedDetail.registration.registration_code || 'PENDING PAYMENT'}
                </span>
                <h2>{selectedDetail.registration.team_name}</h2>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setSelectedDetail(null)}
              >
                <X size={18} />
              </button>
            </div>

            <div className="admin-modal__section">
              <h3>Project Idea ({selectedDetail.registration.domain})</h3>
              <p><strong>{selectedDetail.registration.project_title}</strong></p>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginTop: '0.4rem' }}>
                {selectedDetail.registration.short_description}
              </p>
            </div>

            <div className="admin-modal__section">
              <h3>Team Members ({selectedDetail.members.length})</h3>
              {selectedDetail.members.map((m) => (
                <div key={m.id} style={{ fontSize: '0.86rem', padding: '0.35rem 0' }}>
                  <strong>{m.full_name}</strong> ({m.email}) — {m.college}, {m.department} ({m.year_of_study})
                  {m.is_leader ? ' [Leader]' : ''}
                </div>
              ))}
            </div>

            <div className="admin-modal__section">
              <h3>Manage Competition Progression</h3>
              <div className="admin-inline-form">
                <select
                  className="field-select"
                  value={stageForm.currentRound}
                  onChange={(e) =>
                    setStageForm((p) => ({ ...p, currentRound: Number(e.target.value) }))
                  }
                >
                  <option value={1}>Round 1</option>
                  <option value={2}>Round 2</option>
                  <option value={3}>Round 3</option>
                </select>
                <select
                  className="field-select"
                  value={stageForm.stageStatus}
                  onChange={(e) => setStageForm((p) => ({ ...p, stageStatus: e.target.value }))}
                >
                  <option value="registered">registered</option>
                  <option value="round_1_submitted">round_1_submitted</option>
                  <option value="shortlisted_round_2">shortlisted_round_2</option>
                  <option value="round_2_submitted">round_2_submitted</option>
                  <option value="finalist_round_3">finalist_round_3</option>
                  <option value="round_3_submitted">round_3_submitted</option>
                  <option value="completed">completed</option>
                  <option value="rejected">rejected</option>
                </select>
                <button type="button" className="btn btn-primary btn-sm" onClick={saveStageUpdate}>
                  Save Stage
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

