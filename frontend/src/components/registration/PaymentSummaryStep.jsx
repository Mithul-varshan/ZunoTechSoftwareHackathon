import { Link } from 'react-router-dom';
import { ShieldCheck, Lock, AlertTriangle, Loader2 } from 'lucide-react';

export default function PaymentSummaryStep({
  team,
  members,
  idea,
  feeInr = 500,
  acceptedTerms,
  onToggleTerms,
  paymentError,
  paymentState,
  onPayNow,
}) {
  const totalMembers = 1 + members.length;

  return (
    <div className="reg-form-section">
      <div className="reg-form-section__head">
        <h2>Step 4: Order Summary &amp; Payment</h2>
        <p>
          Review your team details and complete the registration fee via Razorpay. Your
          registration is confirmed only after server-side signature verification.
        </p>
      </div>

      <div className="reg-payment-layout">
        <div className="reg-review-box">
          <h3>Registration Review</h3>
          <div className="reg-review-row">
            <span>Team Name</span>
            <strong>{team.teamName}</strong>
          </div>
          <div className="reg-review-row">
            <span>Team Leader</span>
            <strong>{team.leaderName} ({team.leaderEmail})</strong>
          </div>
          <div className="reg-review-row">
            <span>Total Members</span>
            <strong>{totalMembers} member{totalMembers > 1 ? 's' : ''}</strong>
          </div>
          <div className="reg-review-row">
            <span>Institution</span>
            <strong>{team.college}</strong>
          </div>
          <div className="reg-review-row">
            <span>Project Title</span>
            <strong>{idea.projectTitle}</strong>
          </div>
          <div className="reg-review-row">
            <span>Domain</span>
            <strong>{idea.domain}</strong>
          </div>
        </div>

        <div className="reg-order-card">
          <h3>Order Summary</h3>

          <div className="reg-order-line">
            <span>Registration fee (per team)</span>
            <span>₹{feeInr}</span>
          </div>
          <div className="reg-order-line">
            <span>Number of teams</span>
            <span>1</span>
          </div>
          <div className="reg-order-total">
            <span>Total payable</span>
            <span>₹{feeInr}</span>
          </div>

          <div className="reg-fee-note">
            <ShieldCheck size={16} color="#4285FF" style={{ flexShrink: 0, marginTop: 2 }} />
            <span>
              <strong>Flat team fee:</strong> ₹{feeInr} covers your entire team (1–5 members),
              not per member.
            </span>
          </div>

          <label className="reg-terms-check">
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => onToggleTerms(e.target.checked)}
            />
            <span>
              I acknowledge the{' '}
              <Link to="/policies/terms" target="_blank">
                Terms &amp; Conditions
              </Link>
              ,{' '}
              <Link to="/policies/refund" target="_blank">
                Refund Policy
              </Link>
              , and{' '}
              <Link to="/policies/prize-distribution" target="_blank">
                Prize Distribution Policy
              </Link>{' '}
              (prize pool of up to ₹1,00,000 is subject to official terms).
            </span>
          </label>

          {paymentError && (
            <div className="reg-alert reg-alert--error" role="alert">
              <AlertTriangle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{paymentError}</span>
            </div>
          )}

          <button
            type="button"
            className="btn btn-primary btn-lg"
            style={{ width: '100%', marginTop: '1rem' }}
            disabled={!acceptedTerms || paymentState === 'creating_order' || paymentState === 'verifying'}
            onClick={onPayNow}
          >
            {paymentState === 'creating_order' ? (
              <>
                <Loader2 size={18} className="spin" />
                Initializing Razorpay Order...
              </>
            ) : paymentState === 'verifying' ? (
              <>
                <Loader2 size={18} className="spin" />
                Verifying Payment on Server...
              </>
            ) : (
              <>
                <Lock size={17} />
                Pay ₹{feeInr} &amp; Confirm Registration
              </>
            )}
          </button>

          <p className="reg-secure-caption">
            Secured by Razorpay Checkout. Card/UPI credentials are never stored on ZunoTech servers.
          </p>
        </div>
      </div>
    </div>
  );
}

