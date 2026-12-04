import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import './FinalCtaSection.css';

export default function FinalCtaSection() {
  return (
    <section className="section">
      <div className="container">
        <motion.div
          className="final-cta__panel"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
        >
          <span className="section-eyebrow">Ready to Build</span>
          <h2 className="final-cta__headline">
            <span className="gradient-text">THE NEXT BIG IDEA COULD BE YOURS.</span>
          </h2>
          <p className="final-cta__sub">
            Stop waiting for the perfect opportunity. Start building.
          </p>
          <Link to="/register" className="btn btn-primary btn-lg">
            Register Now
            <ArrowRight size={18} />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}

