import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, ArrowUpRight, UserCheck } from 'lucide-react';
import BrandMark from './BrandMark';
import './Navbar.css';

const NAV_ITEMS = [
  { label: 'About', href: '#about' },
  { label: 'Rounds', href: '#rounds' },
  { label: 'Prizes', href: '#prizes' },
  { label: 'Registration', href: '#registration-info' },
  { label: 'FAQ', href: '#faq' },
];

export default function Navbar({ companyName = 'ZunoTech Software Solutions' }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 24);
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.hash]);

  function handleSectionNav(e, href) {
    e.preventDefault();
    setMobileOpen(false);
    const id = href.replace('#', '');
    if (location.pathname !== '/') {
      navigate(`/${href}`);
      return;
    }
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  return (
    <header className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}>
      <div className="container navbar__container">
        <Link to="/" className="navbar__brand" aria-label="ZunoTech Innovation Challenge Home">
          <BrandMark size={36} />
          <div className="navbar__brand-text">
            <span className="navbar__brand-name">ZunoTech Innovation Challenge</span>
            <span className="navbar__brand-sub">{companyName}</span>
          </div>
        </Link>

        <nav className="navbar__links" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="navbar__link"
              onClick={(e) => handleSectionNav(e, item.href)}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="navbar__actions">
          <Link to="/dashboard" className="btn btn-ghost btn-sm">
            <UserCheck size={16} />
            Participant Portal
          </Link>
          <Link to="/register" className="btn btn-primary btn-sm">
            Register Team
            <ArrowUpRight size={16} />
          </Link>
        </div>

        <button
          type="button"
          className="navbar__toggle"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="navbar__mobile" role="dialog" aria-label="Mobile Navigation">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="navbar__mobile-link"
              onClick={(e) => handleSectionNav(e, item.href)}
            >
              {item.label}
            </a>
          ))}
          <div className="navbar__mobile-actions">
            <Link to="/dashboard" className="btn btn-secondary">
              <UserCheck size={17} />
              Participant Dashboard
            </Link>
            <Link to="/register" className="btn btn-primary">
              Register Your Team – ₹500
              <ArrowUpRight size={17} />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

