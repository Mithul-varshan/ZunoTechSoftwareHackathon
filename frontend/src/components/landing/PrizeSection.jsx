import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Award, ShieldAlert, FileText } from 'lucide-react';
import './PrizeSection.css';

export default function PrizeSection({ prizePool }) {
  const headline = prizePool?.headline || 'UP TO ₹1,00,000';
  const supportingText =
    prizePool?.supportingText ||
    'Compete, innovate, and earn recognition for your ideas and execution.';
  const disclosure =
    prizePool?.disclosure ||
    'Prize pool of up to ₹1,00,000 is subject to official event prize terms, eligibility verification, minimum participation thresholds, and final organizer distribution rules.';
  const distributions = Array.isArray(prizePool?.distributions)
    ? prizePool.distributions.filter((d) => d.isPublished !== false)
    : [];

  return (
    <section id="prizes" className="section">
      <div className="container">
        <motion.div
          className="prizes__box"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
        >
          <div className="prizes__glow" aria-hidden="true" />

          <div className="prizes__grid">
            <div>
              <span className="section-eyebrow">Recognition &amp; Awards</span>
              <h2 className="section-heading">INNOVATION DESERVES RECOGNITION.</h2>

              <div className="prizes__amount gradient-accent-text">{headline}</div>

              <p className="prizes__support">{supportingText}</p>

              <div className="prizes__disclosure">
                <ShieldAlert size={18} color="#F59E0B" style={{ flexShrink: 0, marginTop: 2 }} />
                <span>{disclosure}</span>
              </div>

              <Link to="/policies/prize-distribution" className="btn btn-secondary">
                <FileText size={16} />
                Official Prize Distribution &amp; Eligibility Terms
              </Link>
            </div>

            <div className="prizes__panel">
              <div className="prizes__panel-title">
                <Award size={19} color="#8B5CF6" />
                <span>Prize Distribution Breakdown</span>
              </div>

              {distributions.length > 0 ? (
                <div className="prizes__dist-list">
                  {distributions.map((item) => (
                    <div key={item.id || item.title} className="prizes__dist-item">
                      <div>
                        <div className="prizes__dist-label">{item.title}</div>
                        {item.description && (
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                            {item.description}
                          </div>
                        )}
                      </div>
                      <span className="prizes__dist-amount">
                        {item.amountInr ? `₹${Number(item.amountInr).toLocaleString('en-IN')}` : item.label}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="prizes__pending">
                  Final category-wise prize distribution is configured and published by the
                  ZunoTech Software Solutions organizing team through the Admin Dashboard, in
                  accordance with the official Prize Distribution Policy. No individual award
                  tiers are guaranteed outside published official terms.
                </p>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

