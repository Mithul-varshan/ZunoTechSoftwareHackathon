import { Link } from 'react-router-dom';
import { CheckCircle2, ArrowRight, Copy, Check } from 'lucide-react';
import { useState } from 'react';

export default function RegistrationSuccess({ confirmation }) {
  const [copied, setCopied] = useState(false);

  function copyRegId() {
    if (!confirmation?.registrationCode) return;
    navigator.clipboard?.writeText(confirmation.registrationCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="glass-panel reg-success-card">
      <div className="reg-success-icon">
        <CheckCircle2 size={38} color="#10B981" />
      </div>
      <span className="badge badge-emerald">Payment Verified &amp; Confirmed</span>
      <h1 className="reg-success-title">Team Registration Confirmed!</h1>
      <p className="reg-success-sub">
        Your payment has been verified on the server and your team is officially registered for
        the ZunoTech Innovation Challenge.
      </p>

      <div className="reg-success-id-box">
        <div>
          <span className="reg-success-id-label">Unique Registration ID</span>
          <strong className="reg-success-id-val">{confirmation.registrationCode}</strong>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={copyRegId}>
          {copied ? <Check size={15} /> : <Copy size={15} />}
          {copied ? 'Copied' : 'Copy ID'}
        </button>
      </div>

      <div className="reg-success-meta">
        <div>
          <span>Team Name</span>
          <strong>{confirmation.teamName}</strong>
        </div>
        <div>
          <span>Payment ID</span>
          <strong className="font-mono">{confirmation.paymentId}</strong>
        </div>
        <div>
          <span>Leader Email</span>
          <strong>{confirmation.leaderEmail}</strong>
        </div>
      </div>

      <div className="reg-success-actions">
        <Link to="/dashboard" className="btn btn-primary btn-lg">
          Open Participant Dashboard
          <ArrowRight size={18} />
        </Link>
        <Link to="/" className="btn btn-secondary">
          Return to Home
        </Link>
      </div>
    </div>
  );
}

