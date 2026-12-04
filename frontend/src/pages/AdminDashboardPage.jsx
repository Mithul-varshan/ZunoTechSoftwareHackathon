import { useCallback, useEffect, useState } from 'react';
import { BarChart3, Users, FileCheck2, Settings, LogOut, RefreshCw } from 'lucide-react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import AdminLogin from '../components/admin/AdminLogin';
import AdminOverviewTab from '../components/admin/AdminOverviewTab';
import AdminTeamsTab from '../components/admin/AdminTeamsTab';
import AdminSubmissionsTab from '../components/admin/AdminSubmissionsTab';
import AdminSettingsTab from '../components/admin/AdminSettingsTab';
import { apiRequest } from '../services/api';
import './AdminDashboardPage.css';

const TABS = [
  { key: 'overview', label: 'Overview & Finance', Icon: BarChart3 },
  { key: 'teams', label: 'Teams & Payments', Icon: Users },
  { key: 'submissions', label: 'Submissions & Scoring', Icon: FileCheck2 },
  { key: 'settings', label: 'Rounds, Prizes & CMS', Icon: Settings },
];

export default function AdminDashboardPage({ content }) {
  const [activeTab, setActiveTab] = useState('overview');
  const [authed, setAuthed] = useState(() => Boolean(localStorage.getItem('zt_admin_token')));
  const [loading, setLoading] = useState(false);

  const [overview, setOverview] = useState(null);
  const [registrations, setRegistrations] = useState([]);
  const [payments, setPayments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [rounds, setRounds] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [prizes, setPrizes] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [settings, setSettings] = useState({});

  const [filters, setFilters] = useState({
    search: '',
    college: '',
    location: '',
    paymentStatus: '',
  });

  const loadAll = useCallback(async () => {
    const token = localStorage.getItem('zt_admin_token');
    if (!token) {
      setAuthed(false);
      return;
    }

    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (filters.search) qs.set('search', filters.search);
      if (filters.college) qs.set('college', filters.college);
      if (filters.location) qs.set('location', filters.location);
      if (filters.paymentStatus) qs.set('paymentStatus', filters.paymentStatus);

      const [ov, regs, pays, subs, rnds, anns, przs, exps, stgs] = await Promise.all([
        apiRequest('/admin/overview', { tokenKey: 'zt_admin_token' }),
        apiRequest(`/admin/registrations?${qs.toString()}`, { tokenKey: 'zt_admin_token' }),
        apiRequest('/admin/payments', { tokenKey: 'zt_admin_token' }),
        apiRequest('/admin/submissions', { tokenKey: 'zt_admin_token' }),
        apiRequest('/admin/rounds', { tokenKey: 'zt_admin_token' }),
        apiRequest('/admin/announcements', { tokenKey: 'zt_admin_token' }),
        apiRequest('/admin/prizes', { tokenKey: 'zt_admin_token' }),
        apiRequest('/admin/expenses', { tokenKey: 'zt_admin_token' }),
        apiRequest('/admin/settings', { tokenKey: 'zt_admin_token' }),
      ]);

      setOverview(ov.data || ov);
      setRegistrations(regs.data || regs);
      setPayments(pays.data || pays);
      setSubmissions(subs.data || subs);
      setRounds(rnds.data || rnds);
      setAnnouncements(anns.data || anns);
      setPrizes(przs.data || przs);
      setExpenses(exps.data || exps);
      setSettings(stgs.data || stgs);
      setAuthed(true);
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        localStorage.removeItem('zt_admin_token');
        setAuthed(false);
      }
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    if (authed) {
      loadAll();
    }
  }, [authed, loadAll]);

  function handleFilterChange(field, value) {
    setFilters((prev) => ({ ...prev, [field]: value }));
  }

  function handleLogout() {
    localStorage.removeItem('zt_admin_token');
    setAuthed(false);
  }

  return (
    <>
      <div className="ambient-grid" aria-hidden="true" />
      <Navbar companyName={content.branding.companyName} />

      <main className="dash-page">
        <div className="container">
          {!authed ? (
            <AdminLogin onLoginSuccess={() => setAuthed(true)} />
          ) : (
            <>
              <div className="dash-header">
                <div>
                  <span className="section-eyebrow">Organizer Console</span>
                  <h1>ZunoTech Admin Dashboard</h1>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={loadAll}
                    disabled={loading}
                  >
                    <RefreshCw size={15} />
                    Refresh
                  </button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={handleLogout}>
                    <LogOut size={15} />
                    Sign Out
                  </button>
                </div>
              </div>

              <div className="admin-tabs" role="tablist">
                {TABS.map(({ key, label, Icon }) => (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === key}
                    className={`btn btn-sm ${
                      activeTab === key ? 'btn-primary' : 'btn-secondary'
                    }`}
                    onClick={() => setActiveTab(key)}
                  >
                    <Icon size={15} />
                    {label}
                  </button>
                ))}
              </div>

              {activeTab === 'overview' && (
                <AdminOverviewTab
                  overview={overview}
                  expenses={expenses}
                  onRefresh={loadAll}
                />
              )}
              {activeTab === 'teams' && (
                <AdminTeamsTab
                  registrations={registrations}
                  payments={payments}
                  filters={filters}
                  onFilterChange={handleFilterChange}
                  onRefresh={loadAll}
                />
              )}
              {activeTab === 'submissions' && (
                <AdminSubmissionsTab
                  submissions={submissions}
                  rounds={rounds}
                  onRefresh={loadAll}
                />
              )}
              {activeTab === 'settings' && (
                <AdminSettingsTab
                  rounds={rounds}
                  announcements={announcements}
                  prizes={prizes}
                  settings={settings}
                  onRefresh={loadAll}
                />
              )}
            </>
          )}
        </div>
      </main>

      <Footer content={content} />
    </>
  );
}

