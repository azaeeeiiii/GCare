import { useEffect, useState } from 'react';
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import Landing from './pages/Landing';
import News from './pages/News';
import Feed from './pages/Feed';
import Report from './pages/Report';
import Reports from './pages/Reports';
import Volunteer from './pages/Volunteer';
import Admin from './pages/Admin';
import ChatWidget from './components/ChatWidget';
import DialogHost from './components/Dialog';
import AdminVolunteers from './pages/AdminVolunteers';
import AdminAlerts from './pages/AdminAlerts';
import AdminEvents from './pages/AdminEvents';
import AdminNews from './pages/AdminNews';
import AdminVerifications from './pages/AdminVerifications';
import AdminContact from './pages/AdminContact';
import RequireAuth from './components/RequireAuth';
import Legal from './pages/Legal';
import ComingSoon from './pages/ComingSoon';
import Profile from './pages/Profile';
import About from './pages/About';
import Contact from './pages/Contact';
import ErrorBoundary from './components/ErrorBoundary';
import BackToTop from './components/BackToTop';

function ScrollToHash() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const t = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView(), 0);
      return () => clearTimeout(t);
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

// Reads the type out of the Supabase URL hash or query, once, at startup.
function readAuthType() {
  const url = new URL(window.location.href);
  const hash = url.hash || '';
  const fromHash = hash.replace(/^#/, '').split('&').find((p) => p.startsWith('type='));
  if (fromHash) return fromHash.slice(5);
  return url.searchParams.get('type') || '';
}

function ConfirmNotice() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const type = readAuthType();
    if (type !== 'signup' && type !== 'email_change') return;
    setShow(true);
    window.history.replaceState(null, '', window.location.pathname);
  }, []);

  if (!show) return null;

  return (
    <div className="confirm-notice" role="status">
      <span>
        <strong>Account successfully created.</strong> Welcome to GCare. You are now signed in.
      </span>
      <button type="button" className="confirm-notice__close" onClick={() => setShow(false)} aria-label="Close">✕</button>
    </div>
  );
}

// Sends the user to the Landing page and asks it to open the reset form.
function RecoveryRedirect() {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => {
    const type = readAuthType();
    if (type !== 'recovery') return;
    if (pathname !== '/') navigate('/#reset', { replace: true });
  }, [navigate, pathname]);

  return null;
}

export default function App() {
  const { pathname } = useLocation();
  return (
    <>
      <RecoveryRedirect />
      <ConfirmNotice />
      <ScrollToHash />
      <ErrorBoundary key={pathname}>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/feed" element={<RequireAuth><Feed /></RequireAuth>} />
        <Route path="/report" element={<RequireAuth><Report /></RequireAuth>} />
        <Route path="/reports" element={<RequireAuth><Reports /></RequireAuth>} />
        <Route path="/volunteer" element={<Volunteer />} />
        <Route path="/admin" element={<RequireAuth admin><Admin /></RequireAuth>} />
        <Route path="/admin/volunteers" element={<RequireAuth admin><AdminVolunteers /></RequireAuth>} />
        <Route path="/admin/alerts" element={<RequireAuth admin><AdminAlerts /></RequireAuth>} />
        <Route path="/admin/events" element={<RequireAuth admin><AdminEvents /></RequireAuth>} />
        <Route path="/admin/news" element={<RequireAuth admin><AdminNews /></RequireAuth>} />
        <Route path="/admin/verifications" element={<RequireAuth admin><AdminVerifications /></RequireAuth>} />
        <Route path="/admin/contact" element={<RequireAuth admin><AdminContact /></RequireAuth>} />
        <Route path="/profile" element={<RequireAuth><Profile /></RequireAuth>} />
        <Route path="/news" element={<News />} />
        <Route path="/terms" element={<Legal which="terms" />} />
        <Route path="/privacy" element={<Legal which="privacy" />} />
        <Route path="*" element={<ComingSoon />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
      </Routes>
      </ErrorBoundary>
      <ChatWidget />
      <BackToTop/>
      <DialogHost />
    </>
  );
}