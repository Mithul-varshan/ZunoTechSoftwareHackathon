import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import './FaqSection.css';

export default function FaqSection({ faqs = [] }) {
  const [openId, setOpenId] = useState(faqs[0]?.id || null);

  function toggleFaq(id) {
    setOpenId((prev) => (prev === id ? null : id));
  }

  return (
    <section id="faq" className="section">
      <div className="container-narrow">
        <div className="faq__header">
          <span className="section-eyebrow">FAQ</span>
          <h2 className="section-heading">FREQUENTLY ASKED QUESTIONS.</h2>
          <p className="section-subheading">
            Answers are maintained directly by the ZunoTech Software Solutions organizing team.
          </p>
        </div>

        <div className="faq__list">
          {faqs.map((item, idx) => {
            const id = item.id || `faq-${idx}`;
            const isOpen = openId === id;
            const num = String(idx + 1).padStart(2, '0');
            return (
              <div key={id} className={`faq__item ${isOpen ? 'faq__item--open' : ''}`}>
                <button
                  type="button"
                  className="faq__trigger"
                  aria-expanded={isOpen}
                  onClick={() => toggleFaq(id)}
                >
                  <span>
                    <span className="faq__num">{num}</span>
                    {item.question}
                  </span>
                  <ChevronDown size={18} className="faq__icon" />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      className="faq__answer-wrap"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <div className="faq__answer">{item.answer}</div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

