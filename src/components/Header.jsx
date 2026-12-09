// Defines GCare's headers, including branding, navigation,
// authentication buttons, and logout functionality.

import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { logOut, titleCase, useUser } from '../lib/auth';
import { STATUS, formatDateTime, useReportsState } from '../lib/reports';
import { useAlerts, ALERT_LEVELS } from '../lib/alerts';
import { useNews } from '../lib/news';
import { eventOf, useSignups } from '../lib/volunteer';
import { getMyVerification } from '../lib/verification';
import { useNotificationPrefs } from '../lib/NotificationPrefs.js';
import { ArrowLeft, btn, useDialog, useGoBack } from './ui';

// How recent a community report (new or resolved) must be to show in the bell,
// and the max number of those notifications shown.
const NEW_REPORT_DAYS = 7;
const MAX_NEW_REPORTS = 20;

// The Feed shows only the newest few, so a report inside that window can land
// there. Anything older has no card on the Feed and goes to Community Reports.
const FEED_REPORT_COUNT = 6;

function Brand() {
  return (
    <Link to="/" className="brand" aria-label="GCare home">
      <img src="/images/logo_gcare.jpg" alt="GCare logo" className="brand__logo" />
      <span className="brand__text">
        <span className="brand__name">GCare</span>
        <span className="brand__tagline">Your Safety, Our Community.</span>
      </span>
    </Link>
  );
}

export function SimpleHeader() {
  return (
    <header className="site-header">
      <Brand />
    </header>
  );
}

export function AuthHeader({ onOpenAuth }) {
  const user = useUser();
  const navigate = useNavigate();

  return (
    <header className="site-header">
      <Brand />
      <nav className="site-header__nav" aria-label="Account">
        <span className="site-header__user">{titleCase(user.name)}</span>
        {user.isAdmin && (
          <Link to="/admin" className={btn('outlineDark', 'site-header__btn')}>
            Admin
          </Link>
        )}
        <button
          type="button"
          className={btn('outlineDark', 'site-header__btn')}
          onClick={() => {
            if (!window.confirm('Log out of GCare?')) return;
            logOut();
            navigate('/');
          }}
        >
          Log out
        </button>
      </nav>
    </header>
  );
}

export function Header({ onOpenAuth }) {
  const user = useUser();
  const navigate = useNavigate();

  if (user) {
    return (
      <header className="site-header">
        <Brand />
        <nav className="site-header__nav" aria-label="Account">
          <button
            type="button"
            className="site-header__user site-header__user--btn"
            onClick={() => navigate(user.isAdmin ? '/admin' : '/feed')}
            title={user.isAdmin ? 'Open admin' : 'Go to Feed'}
          >
            {titleCase(user.name)}
          </button>
        </nav>
      </header>
    );
  }

  return (
    <header className="site-header">
      <Brand />
      <nav className="site-header__nav" aria-label="Account">
        <button
          type="button"
          className={btn('outlineDark', 'site-header__btn')}
          onClick={() => onOpenAuth('login')}
        >
          Sign in
        </button>
        <button
          type="button"
          className={btn('navy', 'site-header__btn')}
          onClick={() => onOpenAuth('signup')}
        >
          Create Account
        </button>
      </nav>
    </header>
  );
}

export function PageHeader({ showHome = false }) {
  const goBack = useGoBack();
  return (
    <header className="site-header">
      <div className="site-header__left">
        <a
          href="/"
          onClick={goBack}
          aria-label="Go back"
          className="back-link"
        >
          <ArrowLeft />
        </a>
        <Brand />
      </div>
      {showHome && (
        <Link to="/" onClick={goBack} className={btn('outlineDark', 'site-header__home')}>
          Back to home
        </Link>
      )}
    </header>
  );
}

export function FeedHeader({ user }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const inAdmin = pathname.startsWith('/admin');
  const { reports } = useReportsState();
  const alerts = useAlerts();
  const { news } = useNews();
  const signups = useSignups();
  const [prefs] = useNotificationPrefs(user?.email);
  const [verification, setVerification] = useState(null);
  const [open, setOpen] = useState(false);
  const { ref, onMouseDown, onClick } = useDialog(open, () => setOpen(false));
  const seenKey = `gcare_notifications_seen_${user?.email || 'guest'}`;
  const [seen, setSeen] = useState(() => {
    try {
      return new Set(JSON.parse(localStorage.getItem(seenKey) || '[]'));
    } catch {
      return new Set();
    }
  });

  useEffect(() => {
    let alive = true;
    getMyVerification().then(({ row }) => {
      if (alive) setVerification(row);
    });
    return () => { alive = false; };
  }, [user?.email]);

  const notifications = useMemo(() => {
    const out = [];

    if (prefs?.alerts !== false) {
      alerts.forEach((a) => {
        if (!a.active) return;
        out.push({
          id: `alert-${a.id}`,
          tone: ALERT_LEVELS[a.level]?.color || '#2f6f9f',
          title: a.title,
          text: a.area || '',
          at: a.issuedAt,
          to: `/news?alert=${a.id}`,
        });
      });
    }

    const cutoff = Date.now() - NEW_REPORT_DAYS * 24 * 60 * 60 * 1000;
    const recentReports = reports
      .filter((r) => {
        const t = new Date(r.createdAt).getTime();
        const rt = r.resolvedAt ? new Date(r.resolvedAt).getTime() : 0;
        return t > cutoff || rt > cutoff;
      })
      .sort((a, b) => new Date(b.resolvedAt || b.createdAt) - new Date(a.resolvedAt || a.createdAt))
      .slice(0, MAX_NEW_REPORTS);

    recentReports.forEach((r, i) => {
      out.push({
        id: `report-${r.id}`,
        tone: r.status === 'resolved' ? '#1f7a3e' : '#c2570c',
        title: r.title,
        text: `${STATUS[r.status]?.label || r.status} · ${r.location}`,
        at: r.resolvedAt || r.createdAt,
        to: i < FEED_REPORT_COUNT ? `/feed?report=${r.id}` : `/reports?report=${r.id}`,
      });
    });

    news.forEach((n) => {
      out.push({
        id: `news-${n.id}`,
        tone: '#2f6f9f',
        title: n.title,
        text: n.category || 'Announcement',
        at: n.createdAt || n.created_at,
        to: `/news?item=${n.id}`,
      });
    });

    signups.forEach((s) => {
      const ev = eventOf(s.eventId);
      if (!ev) return;
      out.push({
        id: `signup-${s.id}`,
        tone: '#4a5d7a',
        title: ev.title,
        text: 'Volunteer signup',
        at: s.createdAt,
        to: `/volunteer?tab=mine&signup=${s.id}`,
      });
    });

    return out
      .filter((n) => n.at)
      .sort((a, b) => new Date(b.at) - new Date(a.at));
  }, [alerts, reports, news, signups, prefs]);

  const unreadCount = notifications.filter((n) => !seen.has(n.id)).length;

  /* Save to localStorage first, then update state. Writing first means the
     count survives even when the link navigates away in the same tick. */
  function markSeen(id) {
    const next = new Set(seen);
    next.add(id);
    try {
      localStorage.setItem(seenKey, JSON.stringify([...next]));
    } catch {
    }
    setSeen(next);
  }

  /* Clear all: mark every notification as read in one go. They stay in the
     list — only the unread count resets. */
  function markAllSeen() {
    const next = new Set(notifications.map((n) => n.id));
    try {
      localStorage.setItem(seenKey, JSON.stringify([...next]));
    } catch {
    }
    setSeen(next);
  }

  /* A notification is a button, not a link: mark it seen before navigating,
     or the write never happens. */
  function openNotification(n) {
    markSeen(n.id);
    setOpen(false);
    navigate(n.to);
  }

  return (
    <header className="site-header">
      <Brand />
      <div className="site-header__nav">
        <div className="site-header__account">
          <button
            type="button"
            className="profile-notification-button"
            aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`}
            onClick={() => setOpen(true)}
          >
            <img src="/images/bell_icon_circle.png" alt="" />
            {unreadCount > 0 && (
              <span className="profile-notification-badge">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </button>

          <button
            type="button"
            className="site-header__user site-header__user--btn"
            onClick={() => navigate(inAdmin ? '/feed' : user?.isAdmin ? '/admin' : '/profile')}
            title={inAdmin ? 'Back to Feed' : user?.isAdmin ? 'Open admin' : 'Open profile'}
          >
            {titleCase(user?.name) || 'Account'}
          </button>
        </div>
      </div>
      <dialog
        ref={ref}
        onClose={() => setOpen(false)}
        onMouseDown={onMouseDown}
        onClick={onClick}
        aria-labelledby="notificationsTitle"
        className="profile-notifications-modal"
      >
        <header className="profile-notifications-modal__header">
          <div>
            <h2 id="notificationsTitle">Notifications</h2>
            <p>Tap a notification to see the details.</p>
          </div>
          <div className="profile-notifications-modal__tools">
            {unreadCount > 0 && (
              <button
                type="button"
                className="profile-notifications-modal__clear"
                onClick={markAllSeen}
              >
                Clear all
              </button>
            )}
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close"
              className="profile-notifications-modal__close"
            >
              &times;
            </button>
          </div>
        </header>
        <div className="profile-notifications-modal__body">
          {notifications.length === 0 ? (
            <p className="profile-notifications-empty">You don't have any notifications yet.</p>
          ) : (
            notifications.map((n) => (
              <button
                key={n.id}
                type="button"
                className={`profile-notification ${seen.has(n.id) ? '' : 'profile-notification--unread'}`.trim()}
                onClick={() => openNotification(n)}
              >
                <span className="profile-notification__dot" style={{ backgroundColor: n.tone }} />
                <span className="profile-notification__text">
                  <strong>{n.title}</strong>
                  <span>{n.text}</span>
                  <time>{formatDateTime(n.at)}</time>
                </span>
              </button>
            ))
          )}
        </div>
      </dialog>
    </header>
  );
}
