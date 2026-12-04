import { motion } from 'framer-motion';
import { Lightbulb, Cpu, Rocket } from 'lucide-react';
import TiltCard from '../common/TiltCard';
import './AboutSection.css';

const PILLARS = [
  {
    tag: '01 / Ideation',
    title: 'Innovation',
    description:
      'Identify high-leverage real-world challenges and craft original, defensible approaches that challenge conventional thinking.',
    Icon: Lightbulb,
  },
  {
    tag: '02 / Engineering',
    title: 'Development',
    description:
      'Translate concepts into working prototypes with clean architecture, strong technical execution, and thoughtful user experience.',
    Icon: Cpu,
  },
  {
    tag: '03 / Venture',
    title: 'Entrepreneurship',
    description:
      'Think beyond code—validate scalability, market opportunity, and viable business models ready for real-world deployment.',
    Icon: Rocket,
  },
];

export default function AboutSection() {
  return (
    <section id="about" className="section">
      <div className="container">
        <motion.div
          className="about__header"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
        >
          <span className="section-eyebrow">About the Challenge</span>
          <h2 className="section-heading" style={{ marginBottom: '1.25rem' }}>
            IDEAS ARE JUST THE BEGINNING.
          </h2>
          <p className="section-subheading">
            The ZunoTech Innovation Challenge is designed to bring together creative minds,
            aspiring developers, entrepreneurs, and problem-solvers. Participants will progress
            through three competitive stages, transforming an initial idea into a functional
            prototype and ultimately presenting a scalable solution.
          </p>
        </motion.div>

        <div className="about__cards">
          {PILLARS.map((pillar, index) => {
            const Icon = pillar.Icon;
            return (
              <motion.div
                key={pillar.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.55, delay: index * 0.1 }}
              >
                <TiltCard>
                  <div className="about-card__icon-wrap">
                    <Icon size={25} />
                  </div>
                  <span className="about-card__tag">{pillar.tag}</span>
                  <h3 className="about-card__title">{pillar.title}</h3>
                  <p className="about-card__desc">{pillar.description}</p>
                </TiltCard>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

