import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Users, UserPlus, Crown, ShieldCheck, Check, ArrowRight, IndianRupee } from 'lucide-react';
import './RegistrationInfoSection.css';

export default function RegistrationInfoSection({ registration }) {
  const feeInr = registration?.feeInr ?? 500;
  const minTeamSize = registration?.minTeamSize ?? 1;
  const maxTeamSize = registration?.maxTeamSize ?? 5;

  const facts = [
    { Icon: IndianRupee, text: `Registration fee: ₹${feeInr} per team (not per member)` },
    { Icon: Users, text: `Maximum team size: ${maxTeamSize} members` },
    { Icon: UserPlus, text: `Minimum team size: ${minTeamSize} member (solo eligible)` },
    { Icon: Crown, text: 'Each team must designate one team leader' },
    { Icon: ShieldCheck, text: 'Registration is confirmed only after verified payment' },
    { Icon: Users, text: 'Students can register individually or as a team' },
  ];

  return (
    <section id="registration-info" className="section">
      <div className="container">
        <div className="reg-info__grid">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6 }}
          >
            <span className="section-eyebrow">Team Registration</span>
            <h2 className="section-heading" style={{ marginBottom: '1.1rem' }}>
              YOUR TEAM. YOUR IDEA. YOUR OPPORTUNITY.
            </h2>
            <p className="section-subheading">
              Assemble your builders—or compete solo—and submit your proposed innovation.
              Registration takes just a few minutes and unlocks your Participant Dashboard upon
              server-verified Razorpay confirmation.
            </p>

            <div className="reg-info__facts">
              {facts.map(({ Icon, text }) => (
                <div key={text} className="reg-info__fact">
                  <Icon size={18} className="reg-info__fact-icon" />
                  <span className="reg-info__fact-text">{text}</span>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            className="reg-info__card"
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <div className="reg-info__card-top">
              <div>
                <div className="reg-info__price-label">Official Team Entry</div>
                <div className="reg-info__price">₹{feeInr}</div>
              </div>
              <span className="badge badge-blue">Per Team • 1–{maxTeamSize} Members</span>
            </div>

            <ul className="reg-info__checklist">
              <li className="reg-info__check-item">
                <Check size={17} color="#10B981" />
                <span>Unique Registration ID generated on verified payment</span>
              </li>
              <li className="reg-info__check-item">
                <Check size={17} color="#10B981" />
                <span>Access to Participant Dashboard &amp; round submissions</span>
              </li>
              <li className="reg-info__check-item">
                <Check size={17} color="#10B981" />
                <span>Secure Razorpay payment verification &amp; email confirmation</span>
              </li>
              <li className="reg-info__check-item">
                <Check size={17} color="#10B981" />
                <span>Live shortlisting status &amp; organizer announcements</span>
              </li>
            </ul>

            <Link to="/register" className="btn btn-primary btn-lg reg-info__cta">
              REGISTER YOUR TEAM – ₹{feeInr}
              <ArrowRight size={18} />
            </Link>

            <p className="reg-info__terms-note">
              Before paying, please review the{' '}
              <Link to="/policies/prize-distribution">Prize Distribution Policy</Link>,{' '}
              <Link to="/policies/refund">Refund Policy</Link>, and{' '}
              <Link to="/policies/terms">Terms &amp; Conditions</Link>.
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

