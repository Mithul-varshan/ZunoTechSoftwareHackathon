import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useSiteContent } from './hooks/useSiteContent';
import LandingPage from './pages/LandingPage';
import PolicyPage from './pages/PolicyPage';

const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const ParticipantDashboardPage = lazy(() => import('./pages/ParticipantDashboardPage'));
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage'));

function RouteLoader() {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#080B14',
        color: '#94A3B8',
        fontFamily: 'var(--font-mono)',
        fontSize: '0.88rem',
      }}
    >
      Loading ZunoTech Innovation Challenge...
    </div>
  );
}

export default function App() {
  const { content } = useSiteContent();

  return (
    <BrowserRouter>
      <Suspense fallback={<RouteLoader />}>
        <Routes>
          <Route path="/" element={<LandingPage content={content} />} />
          <Route path="/policies/:policyKey" element={<PolicyPage content={content} />} />
          <Route path="/register" element={<RegisterPage content={content} />} />
          <Route path="/dashboard" element={<ParticipantDashboardPage content={content} />} />
          <Route path="/admin" element={<AdminDashboardPage content={content} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
