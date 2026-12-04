import { useState } from 'react';
import { Trash2, PlusCircle } from 'lucide-react';
import { apiRequest } from '../../services/api';

function formatInr(amount) {
  return `₹${Number(amount || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function AdminOverviewTab({ overview, expenses, onRefresh }) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Operations');
  const [amountInr, setAmountInr] = useState('');
  const [incurredOn, setIncurredOn] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const counts = overview?.counts || {};
  const fin = overview?.financialSummary || {};

  async function handleAddExpense(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await apiRequest('/admin/expenses', {
        method: 'POST',
        tokenKey: 'zt_admin_token',
        body: {
          title,
          category,
          amountInr: Number(amountInr),
          incurredOn: incurredOn || null,
          notes,
        },
      });
      setTitle('');
      setAmountInr('');
      setIncurredOn('');
      setNotes('');
      onRefresh();
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteExpense(id) {
    await apiRequest(`/admin/expenses/${id}`, {
      method: 'DELETE',
      tokenKey: 'zt_admin_token',
    });
    onRefresh();
  }

  return (
    <div className="admin-stack">
      <div className="admin-kpi-grid">
        <div className="dash-stat-card">
          <span>Confirmed Teams</span>
          <strong>{counts.paidTeams ?? 0}</strong>
        </div>
        <div className="dash-stat-card">
          <span>Confirmed Participants</span>
          <strong>{counts.totalConfirmedParticipants ?? 0}</strong>
        </div>
        <div className="dash-stat-card">
          <span>Successful Payments</span>
          <strong style={{ color: '#6EE7B7' }}>{counts.successfulPayments ?? 0}</strong>
        </div>
        <div className="dash-stat-card">
          <span>Failed / Pending</span>
          <strong style={{ color: '#FCD34D' }}>
            {(counts.failedPayments ?? 0)} / {(counts.pendingTeams ?? 0)}
          </strong>
        </div>
      </div>

      <section className="glass-panel admin-section-card">
        <h2>Financial Summary (Gross Collections vs Net Event Balance)</h2>
        <p className="admin-muted">
          Gross registration collections are tracked separately from gateway fees, refunds, and
          event expenses.
        </p>

        <div className="admin-fin-grid">
          <div className="admin-fin-row">
            <span>
              Successful Registrations ({fin.successfulRegistrationsCount ?? 0} × ₹
              {fin.feePerTeamInr ?? 500})
            </span>
            <strong>{formatInr(fin.grossRegistrationValueInr)}</strong>
          </div>
          <div className="admin-fin-row">
            <span>Total Collected Revenue (Captured)</span>
            <strong>{formatInr(fin.totalCollectedRevenueInr)}</strong>
          </div>
          <div className="admin-fin-row">
            <span>Less: Refunds</span>
            <strong style={{ color: '#FDA4AF' }}>- {formatInr(fin.totalRefundsInr)}</strong>
          </div>
          <div className="admin-fin-row">
            <span>Less: Payment Gateway Fees</span>
            <strong style={{ color: '#FDA4AF' }}>- {formatInr(fin.totalGatewayFeesInr)}</strong>
          </div>
          <div className="admin-fin-row">
            <span>Less: Other Event Expenses</span>
            <strong style={{ color: '#FDA4AF' }}>- {formatInr(fin.totalOtherExpensesInr)}</strong>
          </div>
          <div className="admin-fin-row admin-fin-row--net">
            <span>Net Event Balance</span>
            <strong style={{ color: (fin.netEventBalanceInr ?? 0) >= 0 ? '#6EE7B7' : '#FDA4AF' }}>
              {formatInr(fin.netEventBalanceInr)}
            </strong>
          </div>
        </div>
      </section>

      <section className="glass-panel admin-section-card">
        <h2>Event Expenses Ledger</h2>
        <form className="admin-inline-form" onSubmit={handleAddExpense}>
          <input
            type="text"
            className="field-input"
            placeholder="Expense title (e.g. Cloud Hosting, Judging)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <input
            type="text"
            className="field-input"
            placeholder="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            required
          />
          <input
            type="number"
            min="0"
            step="0.01"
            className="field-input"
            placeholder="Amount (₹)"
            value={amountInr}
            onChange={(e) => setAmountInr(e.target.value)}
            required
          />
          <input
            type="date"
            className="field-input"
            value={incurredOn}
            onChange={(e) => setIncurredOn(e.target.value)}
          />
          <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
            <PlusCircle size={15} />
            Add Expense
          </button>
        </form>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Date</th>
                <th>Amount</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {expenses.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                    No event expenses recorded yet.
                  </td>
                </tr>
              ) : (
                expenses.map((exp) => (
                  <tr key={exp.id}>
                    <td>{exp.title}</td>
                    <td>{exp.category}</td>
                    <td>{exp.incurred_on ? String(exp.incurred_on).slice(0, 10) : '—'}</td>
                    <td className="font-mono">{formatInr(exp.amount_inr)}</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        style={{ color: '#FDA4AF' }}
                        onClick={() => handleDeleteExpense(exp.id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

