import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import './PolicyPage.css';

const POLICY_TABS = [
  { key: 'privacy', label: 'Privacy Policy' },
  { key: 'terms', label: 'Terms & Conditions' },
  { key: 'refund', label: 'Refund & Cancellation' },
  { key: 'prize-distribution', label: 'Prize Distribution' },
];

export default function PolicyPage({ content }) {
  const { policyKey = 'terms' } = useParams();
  const policy = content?.policies?.[policyKey] || content?.policies?.terms;

  return (
    <>
      <div className="ambient-grid" aria-hidden="true" />
      <Navbar companyName={content.branding.companyName} />
      <main className="policy-page">
        <div className="container-narrow">
          <div className="policy-page__back">
            <Link to="/" className="btn btn-ghost btn-sm">
              <ArrowLeft size={16} />
              Back to Home
            </Link>
          </div>

          <article className="glass-panel policy-page__card">
            <span className="section-eyebrow">Official Event Policy</span>
            <h1 className="policy-page__title">{policy?.title || 'Official Policy'}</h1>
            <div className="policy-page__body">{policy?.content}</div>

            <nav className="policy-page__nav" aria-label="Policy Documents">
              {POLICY_TABS.map((tab) => (
                <Link
                  key={tab.key}
                  to={`/policies/${tab.key}`}
                  className={`btn btn-sm ${
                    tab.key === policyKey ? 'btn-primary' : 'btn-secondary'
                  }`}
                >
                  {tab.label}
                </Link>
              ))}
            </nav>
          </article>
        </div>
      </main>
      <Footer content={content} />
    </>
  );
}

