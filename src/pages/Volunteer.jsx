import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FeedHeader } from '../components/Header';
import BottomNav from '../components/BottomNav';
import { useUser } from '../lib/auth';
import { EVENTS, SIGNUP_STATUS, cancelSignup, eventOf, formatEventDate, signUp, slotsLeft, useSignups } from '../lib/volunteer';

const ic = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, width: 16, height: 16 };
const PinIcon = () => <svg {...ic}><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg>;

/* An event is "ongoing" on the day itself, "upcoming" before it,
   and "ended" once its day has passed. */
function bucketOf(event) {
  if (!event?.date) return 'upcoming';
  const day = new Date(`${event.date}T00:00:00`);
  if (Number.isNaN(day.getTime())) return 'upcoming';

  const today = new Date();
  const d0 = new Date(day.getFullYear(), day.getMonth(), day.getDate());
  const t0 = new Date(today.getFullYear(), today.getMonth(), today.getDate());

  if (d0.getTime() === t0.getTime()) return 'ongoing';
  return d0.getTime() > t0.getTime() ? 'upcoming' : 'ended';
}

const FILTERS = [
  ['all', 'All'],
  ['upcoming', 'Upcoming'],
  ['ongoing', 'Ongoing'],
  ['ended', 'Ended'],
];

const BUCKET_LABEL = { upcoming: 'Upcoming', ongoing: 'Ongoing', ended: 'Ended' };

function Tabs({ tab, setTab }) {
  const items = [['explore', 'Explore'], ['mine', 'My Activities']];
  return (
    <div className="vtabs" role="tablist">
      {items.map(([id, label]) => (
        <button key={id} type="button" role="tab" aria-selected={tab === id} className={`vtabs__btn ${tab === id ? 'vtabs__btn--on' : ''}`.trim()} onClick={() => setTab(id)}>
          {label}
        </button>
      ))}
    </div>
  );
}

function Badge({ status }) {
  return <span className={`vbadge vbadge--${status}`}>{SIGNUP_STATUS[status].label}</span>;
}

function Explore({ user, signups }) {
  const mineByEvent = useMemo(() => new Map(signups.filter((s) => s.email === user?.email).map((s) => [s.eventId, s])), [signups, user]);

  return (
    <>
      <p className="vintro">Find opportunities to help your community.</p>
      <div className="vgrid">
        {[...EVENTS].sort((a, b) => new Date(b.date) - new Date(a.date)).map((e) => {
          const left = slotsLeft(e, signups);
          const mine = mineByEvent.get(e.id);
          const bucket = bucketOf(e);
          return (
            <article key={e.id} className="vcard">
              <p className="vcard__bucket">{BUCKET_LABEL[bucket]}</p>
              <h2 className="vcard__title">{e.title}</h2>
              <p className="vcard__where"><PinIcon />{e.location}</p>
              <p className="vcard__text">{e.summary}</p>
              <p className="vcard__when">{formatEventDate(e.date)} · {e.time}</p>
              <p className="vcard__slots">{left === 0 ? 'No slots left' : `${left} slots left`}</p>
              {mine ? (
                <div className="vcard__status"><Badge status={mine.status} /></div>
              ) : bucket === 'ended' ? (
                <button type="button" className="vbtn" disabled>Event ended</button>
              ) : user ? (
                <button type="button" className="vbtn" disabled={left === 0} onClick={() => signUp(e.id, user)}>Volunteer</button>
              ) : (
                <Link to="/#login" className="vbtn">Volunteer</Link>
              )}
            </article>
          );
        })}
      </div>

      {!user && (
        <div className="vbanner" role="status">
          <span>Log in to make a difference</span>
          <Link to="/#login" className="vbanner__link">Log in</Link>
        </div>
      )}
    </>
  );
}

function MyActivities({ user, signups, setTab, highlightId }) {
  const [filter, setFilter] = useState('all');

  const mine = useMemo(() => {
    if (!user) return [];
    return signups
      .filter((s) => s.email === user.email)
      .map((s) => {
        const event = eventOf(s.eventId);
        return { signup: s, event, bucket: event ? bucketOf(event) : 'upcoming' };
      })
      .filter((row) => row.event)
      .sort((a, b) => new Date(b.event.date) - new Date(a.event.date));
  }, [signups, user]);

  /* Keep the highlighted one visible even when the filter would hide it. */
  const shown = useMemo(() => {
    if (filter === 'all') return mine;
    const filtered = mine.filter((row) => row.bucket === filter);
    if (highlightId && !filtered.some((row) => String(row.signup.id) === String(highlightId))) {
      const hit = mine.find((row) => String(row.signup.id) === String(highlightId));
      if (hit) return [hit, ...filtered];
    }
    return filtered;
  }, [mine, filter, highlightId]);

  const counts = useMemo(() => {
    const c = { all: mine.length, upcoming: 0, ongoing: 0, ended: 0 };
    mine.forEach((row) => { c[row.bucket] += 1; });
    return c;
  }, [mine]);

  useEffect(() => {
    if (!highlightId) return undefined;
    const t = setTimeout(() => {
      const el = document.getElementById(`signup-${highlightId}`);
      if (!el) return;
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el.classList.add('vcard--highlight');
      setTimeout(() => el.classList.remove('vcard--highlight'), 2500);
    }, 100);
    return () => clearTimeout(t);
  }, [highlightId, shown.length]);

  if (!user) {
    return (
      <p className="rempty">
        <Link to="/#login" className="vlink">Log in</Link> to see the activities you signed up for.
      </p>
    );
  }

  return (
    <>
      <div className="vchips" role="group" aria-label="Filter my activities">
        {FILTERS.map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={filter === id}
            className={`vchip ${filter === id ? 'vchip--on' : ''}`.trim()}
            onClick={() => setFilter(id)}
          >
            {label}
            <span className="vchip__count">{counts[id]}</span>
          </button>
        ))}
      </div>

      <div className="vlist">
        {mine.length === 0 && (
          <p className="rempty">
            You haven’t volunteered for anything yet.{' '}
            <button type="button" className="vlink" onClick={() => setTab('explore')}>Browse opportunities</button>
          </p>
        )}

        {mine.length > 0 && shown.length === 0 && (
          <p className="rempty">No {BUCKET_LABEL[filter]?.toLowerCase()} activities.</p>
        )}

        {shown.map(({ signup: s, event: e, bucket }) => {
          const highlighted = String(s.id) === String(highlightId);
          return (
            <article
              key={s.id}
              id={`signup-${s.id}`}
              className={`vcard vcard--wide ${highlighted ? 'vcard--highlight' : ''}`.trim()}
            >
              <div className="vcard__badge"><Badge status={s.status} /></div>
              <p className="vcard__bucket">{BUCKET_LABEL[bucket]}</p>
              <h2 className="vcard__title">{e.title}</h2>
              <p className="vcard__strong">{formatEventDate(e.date)} · {e.time}</p>
              <p className="vcard__strong">{e.location}</p>
              <p className="vcard__text vcard__text--gap">{e.summary}</p>
              <p className="vcard__text">Role: {e.role}</p>
              <p className="vcard__note">{s.status === 'approved' ? `Reminder: ${e.reminder}` : SIGNUP_STATUS[s.status].note}</p>
              {s.status !== 'rejected' && bucket !== 'ended' && (
                <button type="button" className="vlink vlink--cancel" onClick={() => cancelSignup(s.id)}>Cancel</button>
              )}
            </article>
          );
        })}
      </div>
    </>
  );
}

export default function Volunteer() {
  const user = useUser();
  const signups = useSignups();
  const [searchParams] = useSearchParams();
  const [tab, setTab] = useState(searchParams.get('tab') === 'mine' ? 'mine' : 'explore');
  const highlightId = searchParams.get('signup');

  useEffect(() => {
    document.title = 'Volunteer – GCare';
  }, []);

  useEffect(() => {
    if (searchParams.get('tab') === 'mine') setTab('mine');
  }, [searchParams]);

  return (
    <div className="feed">
      <FeedHeader user={user} />
      <main className="feed__main rpt-main">
        <section className="rpt" aria-label="Volunteer">
          <h1 className="rpt__title">Volunteer</h1>

          <Tabs tab={tab} setTab={setTab} />
          {tab === 'explore' && <Explore user={user} signups={signups} />}
          {tab === 'mine' && <MyActivities user={user} signups={signups} setTab={setTab} highlightId={highlightId} />}
        </section>
      </main>
      <BottomNav />
    </div>
  );
}
