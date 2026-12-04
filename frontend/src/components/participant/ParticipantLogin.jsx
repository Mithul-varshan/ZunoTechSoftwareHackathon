import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, ArrowRight, Loader2 } from 'lucide-react';
import { apiRequest } from '../../services/api';

export default function ParticipantLogin({ onLoginSuccess }) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiRequest('/auth/participant/login', {
        method: 'POST',
        body: { identifier, password },
      });
      const data = res.data || res;
      localStorage.setItem('zt_participant_token', data.token);
      onLoginSuccess();
    } catch (err) {
      setError(err.message || 'Login failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="dash-login-wrap">
      <form className="glass-panel dash-login-card" onSubmit={handleSubmit}>
        <span className="section-eyebrow">Participant Portal</span>
        <h1>Sign in to Team Dashboard</h1>
        <p className="dash-login-sub">
          Enter your Team Leader Email (or Registration ID) and the portal password created during
          registration.
        </p>

        <div className="field-group">
          <label className="field-label" htmlFor="p-identifier">
            Email Address or Registration ID
          </label>
          <input
            id="p-identifier"
            type="text"
            className="field-input"
            placeholder="leader@college.edu or ZTIC-2026-..."
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            required
          />
        </div>

        <div className="field-group">
          <label className="field-label" htmlFor="p-password">
            Portal Password
          </label>
          <input
            id="p-password"
            type="password"
            className="field-input"
            placeholder="Enter password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        {error && <div className="reg-alert reg-alert--error">{error}</div>}

        <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
          {loading ? <Loader2 size={18} className="spin" /> : <Lock size={17} />}
          {loading ? 'Signing in...' : 'Access Dashboard'}
        </button>

        <p className="dash-login-foot">
          Not registered yet?{' '}
          <Link to="/register">
            Register your team <ArrowRight size={13} style={{ display: 'inline' }} />
          </Link>
        </p>
      </form>
    </div>
  );
}

