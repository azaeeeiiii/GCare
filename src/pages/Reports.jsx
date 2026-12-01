import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FeedHeader } from '../components/Header';
import BottomNav from '../components/BottomNav';
import ReportCard from '../components/ReportCard';
import { useUser } from '../lib/auth';
import { CATEGORIES, GROUPS, toFeedItem, useReportsState } from '../lib/reports';

const TYPES = [
  ['all', 'All'],
  ['disaster', GROUPS.disaster.label],
  ['risk', GROUPS.risk.label],
  ['advisory', 'Advisory'],
];

const STATES = [['all', 'Any status'], ['pending', 'Pending'], ['review', 'Under Review'], ['resolved', 'Resolved']];

const BackArrow = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 12H5M11 6l-6 6 6 6" />
  </svg>
);

export default function Reports() {
  const user = useUser();
  const navigate = useNavigate();
  const { reports, loading, error } = useReportsState();
  const [type, setType] = useState('all');

  useEffect(() => {
    document.title = 'Community Reports – GCare';
  }, []);

  const items = useMemo(() => reports.map(toFeedItem), [reports]);

  const shown = useMemo(
    () => items.filter((i) => type === 'all' || i.group === type),
    [items, type],
  );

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
              </button>
            ))}
          </div>

          {loading && <p className="rempty">Loading reports…</p>}
          {!loading && error && <p className="rempty">{error}</p>}
          {!loading && !error && items.length === 0 && (
            <p className="rempty">No reports yet. Be the first to <Link to="/report">report an incident</Link>.</p>
          )}
          {!loading && !error && items.length > 0 && shown.length === 0 && (
            <p className="rempty">No reports here yet.</p>
          )}

          <div className="allrep__grid">
            {shown.map((item) => <ReportCard key={item.id} item={item} />)}
          </div>
        </section>
      </main>

      <BottomNav />
    </div>
  );
}
