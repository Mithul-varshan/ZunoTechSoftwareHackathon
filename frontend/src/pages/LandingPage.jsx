import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import HeroSection from '../components/landing/HeroSection';
import AboutSection from '../components/landing/AboutSection';
import RoundsSection from '../components/landing/RoundsSection';
import PrizeSection from '../components/landing/PrizeSection';
import RegistrationInfoSection from '../components/landing/RegistrationInfoSection';
import FaqSection from '../components/landing/FaqSection';
import FinalCtaSection from '../components/landing/FinalCtaSection';

export default function LandingPage({ content }) {
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const id = location.hash.replace('#', '');
      const el = document.getElementById(id);
      if (el) {
        setTimeout(() => {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
      }
    }
  }, [location.hash]);

  return (
    <>
      <div className="ambient-grid" aria-hidden="true" />
      <Navbar companyName={content.branding.companyName} />
      <main>
        <HeroSection content={content} />
        <AboutSection />
        <RoundsSection rounds={content.rounds} />
        <PrizeSection prizePool={content.prizePool} />
        <RegistrationInfoSection registration={content.registration} />
        <FaqSection faqs={content.faqs} />
        <FinalCtaSection />
      </main>
      <Footer content={content} />
    </>
  );
}

