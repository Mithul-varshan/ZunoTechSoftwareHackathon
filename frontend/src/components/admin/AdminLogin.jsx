import { useState } from 'react';
import { Shield, Loader2 } from 'lucide-react';
import { apiRequest } from '../../services/api';

export default function AdminLogin({ onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiRequest('/auth/admin/login', {
        method: 'POST',
        body: { email, password },
      });
      const data = res.data || res;
      localStorage.setItem('zt_admin_token', data.token);
      onLoginSuccess();
    } catch (err) {
      setError(err.message || 'Admin authentication failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="dash-login-wrap">
      <form className="glass-panel dash-login-card" onSubmit={handleSubmit}>
        <span className="section-eyebrow">Protected Organizer Console</span>
        <h1>Admin Sign In</h1>
        <p className="dash-login-sub">
          Authorized ZunoTech Software Solutions administrators only.
        </p>

        <div className="field-group">
          <label className="field-label" htmlFor="a-email">
            Admin Email
          </label>
          <input
            id="a-email"
            type="email"
            className="field-input"
            placeholder="admin@zunotechsoftware.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="field-group">
          <label className="field-label" htmlFor="a-password">
            Password
          </label>
          <input
            id="a-password"
            type="password"
            className="field-input"
            placeholder="Enter admin password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        {error && <div className="reg-alert reg-alert--error">{error}</div>}

        <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
          {loading ? <Loader2 size={18} className="spin" /> : <Shield size={17} />}
          {loading ? 'Verifying...' : 'Open Admin Console'}
        </button>
      </form>
    </div>
  );
}

