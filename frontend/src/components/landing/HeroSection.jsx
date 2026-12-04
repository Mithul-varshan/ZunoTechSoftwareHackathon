import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Compass, Users, Trophy, Ticket } from 'lucide-react';
import InnovationCoreFallback from '../three/InnovationCoreFallback';
import './HeroSection.css';

const InnovationCoreCanvas = lazy(() => import('../three/InnovationCoreCanvas'));

export default function HeroSection({ content }) {
  const companyName = content?.branding?.companyName || 'ZunoTech Software Solutions';
  const eventTitle = content?.branding?.eventTitle || 'ZunoTech Innovation Challenge';
  const feeInr = content?.registration?.feeInr ?? 500;
  const maxTeamSize = content?.registration?.maxTeamSize ?? 5;

  function scrollToAbout(e) {
    e.preventDefault();
    const el = document.getElementById('about');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <section className="hero" aria-labelledby="hero-headline">
      <div className="hero__ambient-orb hero__ambient-orb--blue" aria-hidden="true" />
      <div className="hero__ambient-orb hero__ambient-orb--violet" aria-hidden="true" />

      <div className="container hero__grid">
        <motion.div
          className="hero__content"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="hero__branding-pill">
            <span className="hero__branding-dot" aria-hidden="true" />
            <span className="hero__branding-text">
              Hosted by <strong>{companyName}</strong>
            </span>
          </div>

          <p className="hero__challenge-name">{eventTitle}</p>

          <h1 id="hero-headline" className="hero__headline">
            <span className="gradient-text">BUILD WHAT&apos;S NEXT.</span>
          </h1>

          <p className="hero__supporting">
            From bold ideas to real-world innovation. Your journey starts here.
          </p>

          <p className="hero__description">
            An innovation challenge by {companyName}. Bring your ideas, build prototypes,
            and transform your vision into something impactful.
          </p>

          <div className="hero__highlights">
            <div className="hero__stat">
              <span className="hero__stat-label">
                <Ticket size={13} color="#4285FF" />
                Registration Fee
              </span>
              <span className="hero__stat-value">₹{feeInr} / team</span>
              <span className="hero__stat-note">Per team, not per member</span>
            </div>

            <div className="hero__stat">
              <span className="hero__stat-label">
                <Trophy size={13} color="#8B5CF6" />
                Prize Pool
              </span>
              <span className="hero__stat-value">Up to ₹1,00,000</span>
              <span className="hero__stat-note">
                Subject to{' '}
                <Link to="/policies/prize-distribution" className="hero__stat-link">
                  prize terms &amp; conditions
                </Link>
              </span>
            </div>

            <div className="hero__stat">
              <span className="hero__stat-label">
                <Users size={13} color="#38BDF8" />
                Team Size
              </span>
              <span className="hero__stat-value">Max {maxTeamSize} Members</span>
              <span className="hero__stat-note">Solo or team (1–{maxTeamSize})</span>
            </div>
          </div>

          <div className="hero__ctas">
            <Link to="/register" className="btn btn-primary btn-lg">
              Register Your Team
              <ArrowRight size={18} />
            </Link>
            <a href="#about" onClick={scrollToAbout} className="btn btn-secondary btn-lg">
              <Compass size={18} />
              Explore Challenge
            </a>
          </div>
        </motion.div>

        <motion.div
          className="hero__visual"
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="hero__visual-backdrop" aria-hidden="true" />
          <Suspense fallback={<InnovationCoreFallback />}>
            <InnovationCoreCanvas />
          </Suspense>
        </motion.div>
      </div>
    </section>
  );
}

