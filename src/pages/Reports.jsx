import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { FeedHeader } from '../components/Header';
import BottomNav from '../components/BottomNav';
import ReportCard from '../components/ReportCard';
import { useUser } from '../lib/auth';
import { CATEGORIES, GROUPS, toFeedItem, useReportsState } from '../lib/reports';
import { useAlerts, ALERT_LEVELS } from '../lib/alerts';
import { useNews } from '../lib/news';

const TYPES = [
  ['all', 'All'],
  ['disaster', GROUPS.disaster.label],
  ['risk', GROUPS.risk.label],
  ['advisory', 'Advisory'],
];

const STATUSES = [
  ['all', 'All statuses'],
  ['pending', 'Pending'],
  ['review', 'Work in Progress'],
  ['resolved', 'Resolved'],
];

const BackArrow = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 12H5M11 6l-6 6 6 6" />
  </svg>
);

const ChevronDown = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="rselect__chev" aria-hidden="true">
    <path d="m6 9 6 6 6-6" />
  </svg>
);

const CalendarIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="feed-icon feed-icon--sm" aria-hidden="true">
    <rect x="4" y="5" width="16" height="15" rx="2" /><path d="M4 10h16M9 3v4M15 3v4" />
  </svg>
);

export default function Reports() {
  const user = useUser();
  const navigate = useNavigate();
  const { reports, loading, error } = useReportsState();
  const alerts = useAlerts();
  const { news } = useNews();
  const [searchParams] = useSearchParams();
  const [type, setType] = useState(searchParams.get('tab') === 'advisory' ? 'advisory' : 'all');
  const [status, setStatus] = useState('all');
  const targetId = searchParams.get('report');

  useEffect(() => {
    document.title = 'Community Reports – GCare';
  }, []);

  /* Newest first. */
  const items = useMemo(
    () =>
      reports
        .map(toFeedItem)
        .sort((a, b) => new Date(b.resolvedAt || b.createdAt) - new Date(a.resolvedAt || a.createdAt)),
    [reports],
  );

  const reportList = useMemo(
    () =>
      items.filter(
        (i) =>
          (type === 'all' || i.group === type) &&
          (status === 'all' || i.status === status),
      ),
    [items, type, status],
  );

  /* Walk back to All so a report from a notification is always on screen. */
  useEffect(() => {
    if (targetId) {
      setType('all');
      setStatus('all');
    }
  }, [targetId]);

  /* A notification about a report lands here. */
  useEffect(() => {
    if (!targetId || loading) return undefined;
    const t = setTimeout(() => {
      const el = document.getElementById(`card-${targetId}`);
      if (!el) return;
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el.classList.add('flash-target');
      setTimeout(() => el.classList.remove('flash-target'), 2500);
    }, 200);
    return () => clearTimeout(t);
  }, [targetId, loading, reportList.length]);

  // Advisory tab: admin announcements and alerts, newest first.
  const advisories = useMemo(() => {
    if (type !== 'advisory') return [];
    const fromNews = news.map((n) => ({
      key: `news-${n.id}`,
      kind: 'Announcement',
      tone: '#c2570c',
      title: n.title,
      text: n.summary,
      where: n.author || 'GCare Team',
      at: n.createdAt,
    }));
    const fromAlerts = alerts.map((a) => ({
      key: `alert-${a.id}`,
      kind: a.active ? 'Active alert' : 'Past alert',
      tone: ALERT_LEVELS[a.level]?.color || '#2f6f9f',
      title: a.title,
      text: Array.isArray(a.body) ? a.body.join(' ') : String(a.body || ''),
      where: a.area || '',
      at: a.issuedAt,
    }));
    return [...fromAlerts, ...fromNews].sort((a, b) => new Date(b.at) - new Date(a.at));
  }, [type, news, alerts]);

  /* Count per filter, for the chip badges. Counts ignore the status filter. */
  const counts = useMemo(() => {
    const c = { all: items.length, disaster: 0, risk: 0, advisory: news.length + alerts.length };
    items.forEach((i) => {
      if (i.group === 'disaster') c.disaster += 1;
      else if (i.group === 'risk') c.risk += 1;
    });
    return c;
  }, [items, news.length, alerts.length]);

  return (
    <div className="feed">
      <FeedHeader user={user} />

      <main className="feed__main rpt-main">
        <section className="rpt allrep" aria-labelledby="allTitle">
          <div className="allrep__bar">
            <button type="button" className="allrep__back" onClick={() => navigate('/feed')} aria-label="Back to Feed">
              <BackArrow />
            </button>
            <h1 id="allTitle" className="rpt__title allrep__title">Community Reports</h1>
          </div>

          <div className="allrep__filters">
            <div className="rchips" role="group" aria-label="Filter by type">
              {TYPES.map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={type === id}
                  className={`rchip ${type === id ? 'rchip--on' : ''}`.trim()}
                  onClick={() => setType(id)}
                >
                  {label}
                  <span className="rchip__count">{counts[id]}</span>
                </button>
              ))}
            </div>

            {type !== 'advisory' && (
              <label className="rselect" htmlFor="statusFilter">
                <select
                  id="statusFilter"
                  className="rselect__input"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  aria-label="Filter by status"
                >
                  {STATUSES.map(([id, label]) => (
                    <option key={id} value={id}>{label}</option>
                  ))}
                </select>
                <ChevronDown />
              </label>
            )}
          </div>

          {type === 'advisory' ? (
            <>
              {advisories.length === 0 && <p className="rempty">No announcements or alerts right now.</p>}
              <div className="allrep__grid">
                {advisories.map((a) => (
                  <article key={a.key} className="news-card news-card--notice">
                    <div className="news-card__body">
                      <div className="news-card__meta">
                        <span className="news-card__tag" style={{ backgroundColor: a.tone }}>{a.kind}</span>
                        <time className="news-card__date"><CalendarIcon />{new Date(a.at).toLocaleDateString('en-PH', { month: 'long', day: 'numeric', year: 'numeric' })}</time>
                      </div>
                      <h3 className="news-card__title">{a.title}</h3>
                      {a.where && <p className="news-card__where">{a.where}</p>}
                      <p className="news-card__text">{a.text}</p>
                    </div>
                  </article>
                ))}
              </div>
            </>
          ) : (
            <>
              {loading && <p className="rempty">Loading reports…</p>}
              {!loading && error && <p className="rempty">{error}</p>}
              {!loading && !error && items.length === 0 && (
                <p className="rempty">No reports yet. Be the first to <Link to="/report">report an incident</Link>.</p>
              )}
              {!loading && !error && items.length > 0 && reportList.length === 0 && (
                <p className="rempty">No reports match these filters.</p>
              )}
              <div className="allrep__grid">
                {reportList.map((item) => <ReportCard key={item.id} item={item} />)}
              </div>
            </>
          )}
        </section>
      </main>

      <BottomNav />
    </div>
  );
}
