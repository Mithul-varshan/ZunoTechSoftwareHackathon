import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Globe } from 'lucide-react';
import BrandMark from './BrandMark';
import './Footer.css';

const CURRENT_YEAR = new Date().getFullYear();

function SocialGlyph({ name }) {
  if (name === 'linkedin') {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z" />
      </svg>
    );
  }
  if (name === 'twitter') {
    return (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M18.244 2.25H21.552L14.325 10.51L22.827 21.75H16.17L10.956 14.933L4.99 21.75H1.68L9.41 12.915L1.254 2.25H8.08L12.793 8.481L18.244 2.25ZM17.083 19.77H18.916L7.084 4.126H5.117L17.083 19.77Z" />
      </svg>
    );
  }
  if (name === 'instagram') {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
      </svg>
    );
  }
  if (name === 'github') {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
      </svg>
    );
  }
  return <Globe size={16} />;
}

export default function Footer({ content }) {
  const branding = content?.branding || {};
  const contact = content?.contact || {};
  const socials = contact?.socials || {};

  const socialEntries = [
    { key: 'website', label: 'Website', href: socials.website },
    { key: 'linkedin', label: 'LinkedIn', href: socials.linkedin },
    { key: 'twitter', label: 'X / Twitter', href: socials.twitter },
    { key: 'instagram', label: 'Instagram', href: socials.instagram },
    { key: 'github', label: 'GitHub', href: socials.github },
  ].filter((item) => Boolean(item.href && item.href.trim()));

  const hasContactInfo = Boolean(contact.email || contact.phone || contact.location);

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__grid">
          <div className="footer__brand">
            <div className="footer__brand-head">
              <BrandMark size={38} />
              <div>
                <div className="footer__title">{branding.companyName || 'ZunoTech Software Solutions'}</div>
                <div className="footer__domain">{branding.domain || 'hackathon.zunotechsoftware.com'}</div>
              </div>
            </div>
            <p className="footer__about">
              {branding.aboutOrganizer ||
                'ZunoTech Software Solutions hosts the ZunoTech Innovation Challenge to empower builders, engineers, and entrepreneurs.'}
            </p>
          </div>

          <div>
            <h3 className="footer__col-title">Challenge</h3>
            <ul className="footer__list">
              <li>
                <a href="/#about" className="footer__link">
                  About the Challenge
                </a>
              </li>
              <li>
                <a href="/#rounds" className="footer__link">
                  3-Round Structure
                </a>
              </li>
              <li>
                <a href="/#prizes" className="footer__link">
                  Prize Pool & Terms
                </a>
              </li>
              <li>
                <Link to="/register" className="footer__link">
                  Team Registration
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="footer__link">
                  Participant Dashboard
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer__col-title">Legal & Policies</h3>
            <ul className="footer__list">
              <li>
                <Link to="/policies/privacy" className="footer__link">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/policies/terms" className="footer__link">
                  Terms and Conditions
                </Link>
              </li>
              <li>
                <Link to="/policies/refund" className="footer__link">
                  Refund and Cancellation Policy
                </Link>
              </li>
              <li>
                <Link to="/policies/prize-distribution" className="footer__link">
                  Prize Distribution Policy
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer__col-title">Contact & Channels</h3>
            {hasContactInfo ? (
              <ul className="footer__list">
                {contact.email && (
                  <li>
                    <a href={`mailto:${contact.email}`} className="footer__link">
                      <Mail size={15} />
                      {contact.email}
                    </a>
                  </li>
                )}
                {contact.phone && (
                  <li>
                    <a href={`tel:${contact.phone}`} className="footer__link">
                      <Phone size={15} />
                      {contact.phone}
                    </a>
                  </li>
                )}
                {contact.location && (
                  <li className="footer__link">
                    <MapPin size={15} />
                    <span>{contact.location}</span>
                  </li>
                )}
              </ul>
            ) : (
              <p className="footer__contact-note">
                Official organizer email, contact details, and social channels are configurable from the Admin Dashboard.
              </p>
            )}

            {socialEntries.length > 0 && (
              <div className="footer__socials" aria-label="Official Social Links">
                {socialEntries.map(({ key, label, href }) => (
                  <a
                    key={key}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="footer__social-btn"
                    aria-label={label}
                    title={label}
                  >
                    <SocialGlyph name={key} />
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="footer__bottom">
          <span>
            © {CURRENT_YEAR} {branding.companyName || 'ZunoTech Software Solutions'}. All rights reserved.
          </span>
          <div className="footer__bottom-links">
            <Link to="/admin" className="footer__link">
              Organizer Console
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
