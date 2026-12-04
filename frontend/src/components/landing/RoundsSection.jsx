import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { CalendarClock, CheckCircle2, Sparkles, ArrowRight } from 'lucide-react';
import './RoundsSection.css';

function formatRoundSchedule(round) {
  if (round.startDate || round.endDate || round.submissionDeadline) {
    const parts = [];
    if (round.startDate) {
      parts.push(`Opens: ${new Date(round.startDate).toLocaleDateString('en-IN', { dateStyle: 'medium' })}`);
    }
    if (round.submissionDeadline) {
      parts.push(
        `Deadline: ${new Date(round.submissionDeadline).toLocaleDateString('en-IN', { dateStyle: 'medium' })}`
      );
    }
    return parts.join(' • ');
  }
  return round.scheduleStatus || 'Dates configurable via Admin Dashboard';
}

export default function RoundsSection({ rounds = [] }) {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 75%', 'end 65%'],
  });

  const scaleProgress = useTransform(scrollYProgress, [0, 1], [0.05, 1]);

  function scrollToRound(roundNumber) {
    const el = document.getElementById(`round-${roundNumber}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  return (
    <section id="rounds" className="section" ref={containerRef}>
      <div className="container">
        <motion.div
          className="rounds__header"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
        >
          <span className="section-eyebrow">Competition Architecture</span>
          <h2 className="section-heading" style={{ marginBottom: '1.1rem' }}>
            THREE STAGES TO REAL-WORLD IMPACT.
          </h2>
          <p className="section-subheading">
            Progress from an initial concept deck to a functional prototype and final business
            evaluation. Round timelines and submission windows are published directly by the
            ZunoTech Software Solutions organizing team.
          </p>
        </motion.div>

        <div className="rounds__stepper" aria-label="Competition Stage Overview">
          <div className="rounds__stepper-track" aria-hidden="true">
            <motion.div className="rounds__stepper-fill" style={{ scaleX: scaleProgress }} />
          </div>
          {rounds.map((round) => (
            <button
              key={round.roundNumber}
              type="button"
              className="rounds__step-pill"
              onClick={() => scrollToRound(round.roundNumber)}
            >
              <span className="rounds__step-num">0{round.roundNumber}</span>
              <div>
                <div className="rounds__step-label">{round.code}</div>
                <div className="rounds__step-name">{round.name}</div>
              </div>
            </button>
          ))}
        </div>

        <div className="rounds__timeline">
          <div className="rounds__spine" aria-hidden="true">
            <motion.div className="rounds__spine-progress" style={{ scaleY: scaleProgress }} />
          </div>

          {rounds.map((round, index) => (
            <motion.article
              key={round.roundNumber}
              id={`round-${round.roundNumber}`}
              className="round-card"
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-70px' }}
              transition={{ duration: 0.55, delay: index * 0.08 }}
            >
              <div className="round-card__node" aria-hidden="true">
                <span className="round-card__node-dot" />
              </div>

              <div className="round-card__top">
                <div>
                  <div className="round-card__code">
                    {round.code} – {round.name.toUpperCase()}
                  </div>
                  <h3 className="round-card__name">{round.name}</h3>
                  <p className="round-card__tagline">&ldquo;{round.tagline}&rdquo;</p>
                </div>

                <div className="round-card__meta">
                  <span
                    className={`badge ${
                      round.isSubmissionOpen ? 'badge-emerald' : 'badge-neutral'
                    }`}
                  >
                    {round.isSubmissionOpen ? 'Submissions Active' : 'Submissions Closed / Pending'}
                  </span>
                  <span className="round-card__schedule">
                    <CalendarClock size={14} />
                    {formatRoundSchedule(round)}
                  </span>
                </div>
              </div>

              <div className="round-card__body">
                <div>
                  <h4 className="round-card__col-title">
                    {round.roundNumber === 1
                      ? 'Participants Must'
                      : round.roundNumber === 2
                      ? 'Shortlisted Teams Must'
                      : 'Finalist Expectations'}
                  </h4>
                  <ul className="round-card__list">
                    {round.requirements.map((item) => (
                      <li key={item} className="round-card__list-item">
                        <CheckCircle2 size={16} className="round-card__list-icon" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="round-card__col-title">Evaluation Criteria</h4>
                  <div className="round-card__criteria-grid">
                    {round.evaluationCriteria.map((criterion) => (
                      <span key={criterion} className="round-card__criterion">
                        <Sparkles size={13} color="#8B5CF6" />
                        {criterion}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="round-card__footer">
                <span>{round.outcomeNote}</span>
                <ArrowRight size={16} />
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

