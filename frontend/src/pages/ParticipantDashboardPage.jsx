import { useCallback, useEffect, useState } from 'react';
import { LogOut, Megaphone, Users, Lightbulb, RefreshCw } from 'lucide-react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import ParticipantLogin from '../components/participant/ParticipantLogin';
import ProgressTracker from '../components/participant/ProgressTracker';
import RoundSubmissionCard from '../components/participant/RoundSubmissionCard';
import { apiRequest } from '../services/api';
import './ParticipantDashboardPage.css';

export default function ParticipantDashboardPage({ content }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    const token = localStorage.getItem('zt_participant_token');
    if (!token) {
      setData(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const res = await apiRequest('/participant/dashboard', {
        tokenKey: 'zt_participant_token',
      });
      setData(res.data || res);
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        localStorage.removeItem('zt_participant_token');
        setData(null);
      } else {
        setError(err.message || 'Unable to load dashboard.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  function handleLogout() {
    localStorage.removeItem('zt_participant_token');
    setData(null);
  }

  return (
    <>
      <div className="ambient-grid" aria-hidden="true" />
      <Navbar companyName={content.branding.companyName} />

      <main className="dash-page">
        <div className="container">
          {!data && !loading ? (
            <ParticipantLogin onLoginSuccess={loadDashboard} />
          ) : loading ? (
            <div className="glass-panel" style={{ padding: '2.5rem', textAlign: 'center' }}>
              Loading Participant Dashboard...
            </div>
          ) : (
            <>
              <div className="dash-header">
                <div>
                  <span className="section-eyebrow">Participant Dashboard</span>
                  <h1>{data.team.teamName}</h1>
                  <div className="dash-header__meta">
                    <span className="badge badge-blue font-mono">
                      {data.registration.registrationCode}
                    </span>
                    <span className="badge badge-emerald">
                      Payment: {data.registration.paymentStatus}
                    </span>
                    <span className="badge badge-violet">
                      Current Round: 0{data.registration.currentRound}
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={loadDashboard}>
                    <RefreshCw size={15} />
                    Refresh
                  </button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={handleLogout}>
                    <LogOut size={15} />
                    Sign Out
                  </button>
                </div>
              </div>

              {error && <div className="reg-alert reg-alert--error">{error}</div>}

              <div className="dash-summary-grid">
                <div className="dash-stat-card">
                  <span>Registration ID</span>
                  <strong className="font-mono">{data.registration.registrationCode}</strong>
                </div>
                <div className="dash-stat-card">
                  <span>Shortlisting Status</span>
                  <strong style={{ textTransform: 'capitalize' }}>
                    {data.registration.stageStatus.replace(/_/g, ' ')}
                  </strong>
                </div>
                <div className="dash-stat-card">
                  <span>Team Size</span>
                  <strong>{data.team.memberCount} Member(s)</strong>
                </div>
                <div className="dash-stat-card">
                  <span>Payment Ref</span>
                  <strong className="font-mono">
                    {data.payment?.razorpay_payment_id || 'Verified'}
                  </strong>
                </div>
              </div>

              <ProgressTracker stageStatus={data.registration.stageStatus} />

              <div className="dash-main-grid">
                <div className="dash-col-stack">
                  {data.rounds.map((round) => {
                    const existing = data.submissions.find(
                      (s) => Number(s.roundNumber) === Number(round.roundNumber)
                    );
                    return (
                      <RoundSubmissionCard
                        key={round.roundNumber}
                        round={round}
                        registration={data.registration}
                        existingSubmission={existing}
                        onSubmitted={loadDashboard}
                      />
                    );
                  })}
                </div>

                <div className="dash-col-stack">
                  <section className="glass-panel dash-info-card">
                    <h2>
                      <Megaphone size={18} color="#4285FF" />
                      Announcements
                    </h2>
                    {data.announcements.length === 0 ? (
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                        No announcements published yet.
                      </p>
                    ) : (
                      data.announcements.map((a) => (
                        <div key={a.id} className="dash-announcement">
                          <h4>{a.title}</h4>
                          <p>{a.message}</p>
                        </div>
                      ))
                    )}
                  </section>

                  <section className="glass-panel dash-info-card">
                    <h2>
                      <Lightbulb size={18} color="#8B5CF6" />
                      Submitted Project Idea
                    </h2>
                    <p style={{ fontWeight: 600, marginBottom: '0.35rem' }}>
                      {data.project.projectTitle}
                    </p>
                    <span className="badge badge-violet" style={{ marginBottom: '0.75rem' }}>
                      {data.project.domain}
                    </span>
                    <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                      {data.project.shortDescription}
                    </p>
                  </section>

                  <section className="glass-panel dash-info-card">
                    <h2>
                      <Users size={18} color="#38BDF8" />
                      Team Roster ({data.team.members.length})
                    </h2>
                    {data.team.members.map((m) => (
                      <div key={m.id} className="dash-member-item">
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                          <strong>{m.fullName}</strong>
                          {m.isLeader && <span className="badge badge-amber">Leader</span>}
                        </div>
                        <div style={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>
                          {m.email} • {m.college}
                        </div>
                      </div>
                    ))}
                  </section>
                </div>
              </div>
            </>
          )}
        </div>
      </main>

      <Footer content={content} />
    </>
  );
}

