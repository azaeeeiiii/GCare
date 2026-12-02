import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FeedHeader } from '../components/Header';
import LocationModal from '../components/LocationModal';
import NotificationModal from '../components/NotificationModal';
import ConfirmModal from '../components/ConfirmModal';
import IdVerification from '../components/IdVerification';
import { MyVerifiedBadge } from '../components/VerifiedBadge';
import { deleteAccount, logOut, titleCase, updateAvatar, updateEmail, updatePassword, updateProfile, useUser } from '../lib/auth';
import { STATUS, formatDateTime, useReportsState } from '../lib/reports';
import { useNotificationPrefs } from '../lib/notificationPrefs';

const iconProps = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
};

const navImg = (file) => <img src={`/images/${file}`} alt="" aria-hidden="true" className="feed-nav__icon feed-nav__icon--img" />;
const FeedIcon = () => navImg('feed_icon.png');
const ReportIcon = () => navImg('report_icon.png');
const VolunteerIcon = () => navImg('volunteer_icon.png');
const ProfileIcon = () => navImg('profile_icon.png');
const CheckIcon = () => <svg {...iconProps}><path d="m5 12 4 4L19 6" /></svg>;
const LockIcon = () => <svg {...iconProps}><rect x="5" y="10" width="14" height="10" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v2" /></svg>;
const MailIcon = () => <svg {...iconProps}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>;
const PinIcon = () => <svg {...iconProps}><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg>;
const ArrowIcon = () => <svg {...iconProps}><path d="m9 6 6 6-6 6" /></svg>;
const TrashIcon = () => <svg {...iconProps}><path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13M10 11v6M14 11v6" /></svg>;
const SignOutIcon = () => <svg {...iconProps}><path d="M15 12H3M7 8l-4 4 4 4M11 4h8v16h-8" /></svg>;
const ChevronDown = () => <svg {...iconProps}><path d="m6 9 6 6 6-6" /></svg>;

/* Eye open and eye off, for the password fields. */
const EyeIcon = () => (
  <svg {...iconProps}>
    <path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6-10-6-10-6z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);
const EyeOffIcon = () => (
  <svg {...iconProps}>
    <path d="M3 3l18 18" />
    <path d="M10.6 5.2A10.9 10.9 0 0 1 12 5c6.4 0 10 6 10 6a17.6 17.6 0 0 1-3.1 3.7" />
    <path d="M6.2 6.7A17.4 17.4 0 0 0 2 11s3.6 6 10 6a10.6 10.6 0 0 0 4-.8" />
    <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
  </svg>
);

const MIN_PASSWORD = 8;

/* One password field with a show / hide eye. */
function PasswordInput({ id, label, value, onChange, autoComplete = 'new-password' }) {
  const [show, setShow] = useState(false);
  return (
    <label htmlFor={id}>
      {label}
      <span className="profile-password__wrap">
        <input
          id={id}
          type={show ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
        />
        <button
          type="button"
          className="profile-password__eye"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? 'Hide password' : 'Show password'}
          aria-pressed={show}
          title={show ? 'Hide password' : 'Show password'}
        >
          {show ? <EyeOffIcon /> : <EyeIcon />}
        </button>
      </span>
    </label>
  );
}

const NAV = [
  { to: '/feed', label: 'Feed', icon: <FeedIcon /> },
  { to: '/report', label: 'Report', icon: <ReportIcon /> },
  { to: '/volunteer', label: 'Volunteer', icon: <VolunteerIcon /> },
  { to: '/profile', label: 'Profile', icon: <ProfileIcon /> },
];

function Avatar({ image, onUpload }) {
  return (
    <div className="profile-avatar-wrap">
      <div className="profile-avatar profile-avatar--image">
        {image ? (
          <img src={image} alt="" className="profile-avatar__photo" />
        ) : (
          <>
            <span className="profile-avatar__cloud profile-avatar__cloud--one" />
            <span className="profile-avatar__cloud profile-avatar__cloud--two" />
            <span className="profile-avatar__hill" />
          </>
        )}
      </div>
      <label className="profile-avatar__upload" title="Change profile photo">
        <input type="file" accept="image/png,image/jpeg,image/webp" onChange={onUpload} aria-label="Change profile photo" />
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 20h4l10-10-4-4L4 16zM14 6l4 4" />
        </svg>
      </label>
    </div>
  );
}

function ProfileSetup({ initialValues, onSaved }) {
  const [values, setValues] = useState(initialValues || { userType: '', location: '' });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    const result = await updateProfile(values);
    setSaving(false);
    if (!result.ok) return setMessage(result.error);
    onSaved();
  }

  return (
    <form className="profile-password" onSubmit={save}>
      <label className="profile-field">
        User type
        <span className="profile-select">
          <select value={values.userType} onChange={(e) => setValues({ ...values, userType: e.target.value })}>
            <option value="">Select your user type</option>
            <option value="Student">Student</option>
            <option value="Resident">Resident</option>
            <option value="Worker">Worker</option>
            <option value="Volunteer">Volunteer</option>
            <option value="Other">Other</option>
          </select>
          <ChevronDown />
        </span>
      </label>
      <label className="profile-field">
        Location
        <input type="text" value={values.location} onChange={(e) => setValues({ ...values, location: e.target.value })} placeholder="e.g. Universe 2" />
      </label>
      {message && <p className="profile-form-message" role="status">{message}</p>}
      <div className="profile-password__actions">
        <button type="submit" className="profile-button profile-button--primary" disabled={saving}>
          {saving ? 'Saving…' : 'Save Profile'}
        </button>
      </div>
    </form>
  );
}

function PasswordEditor({ onDone }) {
  const [values, setValues] = useState({ current: '', next: '', confirm: '' });
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  const tooShort = values.next.length > 0 && values.next.length < MIN_PASSWORD;
  const mismatch = values.confirm.length > 0 && values.next !== values.confirm;
  const canSave = !saving && values.current && values.next.length >= MIN_PASSWORD && values.next === values.confirm;

  async function save(e) {
    e.preventDefault();
    if (values.next.length < MIN_PASSWORD) {
      return setMessage(`Password must be at least ${MIN_PASSWORD} characters.`);
    }
    if (values.next !== values.confirm) return setMessage('The new passwords do not match.');
    setSaving(true);
    setMessage('');
    const result = await updatePassword(values.current, values.next);
    setSaving(false);
    if (!result.ok) return setMessage(result.error);
    onDone();
  }

  return (
    <form className="profile-password" onSubmit={save}>
      <PasswordInput
        id="pwCurrent"
        label="Current password"
        value={values.current}
        onChange={(e) => setValues({ ...values, current: e.target.value })}
        autoComplete="current-password"
      />

      <PasswordInput
        id="pwNext"
        label="New password"
        value={values.next}
        onChange={(e) => setValues({ ...values, next: e.target.value })}
      />
      <p className={`profile-hint ${tooShort ? 'profile-hint--bad' : ''}`.trim()}>
        {tooShort
          ? `At least ${MIN_PASSWORD} characters (${values.next.length} so far).`
          : `Use at least ${MIN_PASSWORD} characters.`}
      </p>

      <PasswordInput
        id="pwConfirm"
        label="Confirm new password"
        value={values.confirm}
        onChange={(e) => setValues({ ...values, confirm: e.target.value })}
      />
      {mismatch && <p className="profile-hint profile-hint--bad">The new passwords do not match.</p>}

      {message && <p className="profile-form-message" role="status">{message}</p>}
      <div className="profile-password__actions">
        <button type="button" className="profile-button profile-button--quiet" onClick={onDone}>Cancel</button>
        <button type="submit" className="profile-button" disabled={!canSave}>
          {saving ? 'Saving…' : 'Save Password'}
        </button>
      </div>
    </form>
  );
}

function EmailEditor({ currentEmail, onDone }) {
  const [values, setValues] = useState({ email: '', confirm: '' });
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  async function save(e) {
    e.preventDefault();
    if (values.email.trim().toLowerCase() !== values.confirm.trim().toLowerCase()) {
      return setMessage('The email addresses do not match.');
    }
    setSaving(true);
    setMessage('');
    const result = await updateEmail(values.email);
    setSaving(false);
    if (!result.ok) return setMessage(result.error);
    if (result.confirmationRequired) {
      return setMessage('Check your inbox to confirm the new email address.');
    }
    onDone();
  }

  return (
    <form className="profile-password" onSubmit={save}>
      <p className="profile-form-message">Current email: {currentEmail}</p>
      <label>New email<input type="email" value={values.email} onChange={(e) => setValues({ ...values, email: e.target.value })} autoComplete="email" required /></label>
      <label>Confirm new email<input type="email" value={values.confirm} onChange={(e) => setValues({ ...values, confirm: e.target.value })} autoComplete="email" required /></label>
      {message && <p className="profile-form-message" role="status">{message}</p>}
      <div className="profile-password__actions">
        <button type="button" className="profile-button profile-button--quiet" onClick={onDone}>Cancel</button>
        <button type="submit" className="profile-button" disabled={saving}>{saving ? 'Saving…' : 'Save Email'}</button>
      </div>
    </form>
  );
}

export default function Profile() {
  const user = useUser();
  const navigate = useNavigate();
  const { reports: allReports, loading: reportsLoading, error: reportsError } = useReportsState();
  const mineReports = allReports.filter((report) => report.mine).slice(0, 3);
  const [editingPassword, setEditingPassword] = useState(false);
  const [editingEmail, setEditingEmail] = useState(false);
  const [notice, setNotice] = useState('');
  const [locations, setLocations] = useState([]);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [signOutOpen, setSignOutOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [deletePassword, setDeletePassword] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [avatarMessage, setAvatarMessage] = useState('');
  const [editingProfile, setEditingProfile] = useState(false);
  const [notificationPreferences, saveNotificationPreferences] = useNotificationPrefs(user?.email);

  const avatar = user?.avatar || '';

  useEffect(() => {
    document.title = 'Profile – GCare';
  }, []);

  async function uploadAvatar(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setAvatarMessage('Please choose an image file.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setAvatarMessage('Please choose an image smaller than 5 MB.');
      return;
    }
    setAvatarMessage('Uploading...');
    const result = await updateAvatar(file);
    setAvatarMessage(result.ok ? 'Profile photo updated.' : result.error);
  }

  function signOut() {
    logOut();
    navigate('/');
  }

  async function removeAccount() {
    if (!deletePassword) {
      setDeleteError('Please enter your password.');
      return;
    }
    setDeleting(true);
    const result = await deleteAccount(deletePassword);
    setDeleting(false);
    if (!result.ok) {
      setDeleteError(result.error);
      return;
    }
    setDeleteOpen(false);
    navigate('/');
  }

  function openDelete() {
    setDeleteError('');
    setDeletePassword('');
    setDeleteOpen(true);
  }

  function closeDelete() {
    setDeleteOpen(false);
    setDeletePassword('');
    setDeleteError('');
  }

  return (
    <div className="profile-page">
      <FeedHeader user={user} />
      <main className="profile-main">
        <div className="profile-column profile-column--left">
        <section className="profile-card profile-card--identity">
          <div className="profile-identity">
            <Avatar image={avatar} onUpload={uploadAvatar} />
            <div><h1>{titleCase(user.name)}<MyVerifiedBadge size={26} /></h1><p className="profile-email">{user.email}</p></div>
          </div>
          {avatarMessage && <p className="profile-form-message" role="status">{avatarMessage}</p>}
          {editingProfile || !user.userType || !user.location ? (
            <ProfileSetup
              initialValues={{ userType: user.userType || '', location: user.location || '' }}
              onSaved={() => setEditingProfile(false)}
            />
          ) : (
            <div className="profile-details">
              <div><strong>▰</strong><span>{user.userType}</span></div>
              <div><PinIcon /><span>{user.location}</span></div>
              <button type="button" className="profile-button profile-button--quiet" onClick={() => setEditingProfile(true)}>Edit</button>
            </div>
          )}
        </section>

        <section className="profile-card profile-card--reports">
          <header><div><h2>Report History</h2><p>View your submitted reports.</p></div><Link to="/report?tab=mine" className="profile-view-all">View All <ArrowIcon /></Link></header>
          <div className="profile-reports">
            {reportsLoading && <p className="profile-report-empty">Loading reports...</p>}
            {!reportsLoading && reportsError && <p className="profile-report-empty">{reportsError}</p>}
            {!reportsLoading && !reportsError && mineReports.length === 0 && (
              <p className="profile-report-empty">You haven’t submitted any reports yet.</p>
            )}
            {!reportsLoading && !reportsError && mineReports.map((report) => {
              const statusTone = report.status === 'pending' ? 'pending' : report.status === 'resolved' ? 'resolved' : 'review';
              return (
                <Link
                  className="profile-report"
                  to={`/report?tab=mine&report=${encodeURIComponent(report.id)}`}
                  key={report.id}
                  aria-label={`View ${report.title} in My Reports`}
                >
                  <div className="profile-report__image">
                    {report.photo ? (
                      <img src={report.photo} alt="" className="profile-report__photo" />
                    ) : (
                      <><span className="profile-avatar__cloud profile-avatar__cloud--one" /><span className="profile-avatar__hill" /></>
                    )}
                  </div>
                  <div className="profile-report__text"><strong>{report.title}</strong><span>{formatDateTime(report.createdAt)}</span></div>
                  <span className={`profile-status profile-status--${statusTone}`}><CheckIcon />{STATUS[report.status]?.label || report.status}</span><ArrowIcon />
                </Link>
              );
            })}
          </div>
        </section>
        </div>

        <div className="profile-column profile-column--right">
        <IdVerification />

        <section className="profile-card profile-card--security">
          <header><h2>Account Security</h2><p>Keep your account safe and secure</p></header>
          {editingPassword ? <PasswordEditor onDone={() => setEditingPassword(false)} /> : editingEmail ? <EmailEditor currentEmail={user.email} onDone={() => setEditingEmail(false)} /> : <><div className="profile-row"><MailIcon /><div><strong>Email</strong><span>Current email: {user.email}</span></div><button type="button" className="profile-button" onClick={() => setEditingEmail(true)}>Change Email</button></div><div className="profile-row"><LockIcon /><div><strong>Password</strong><span>Last updated: {user.passwordUpdatedAt ? formatDateTime(user.passwordUpdatedAt) : 'Not yet changed'}</span></div><button type="button" className="profile-button" onClick={() => setEditingPassword(true)}>Change Password</button></div></>}
        </section>

        <section className="profile-card profile-card--danger"><TrashIcon /><div><strong>Delete Account</strong><span>Permanently delete your GCare account and associated profile data.</span></div><button type="button" className="profile-button" onClick={openDelete}>Delete Account</button></section>
        <section className="profile-card profile-card--signout"><SignOutIcon /><div><strong>Log Out</strong><span>Log out from your GCare account on this device.</span></div><button type="button" className="profile-button" onClick={() => setSignOutOpen(true)}>Log Out</button></section>
        </div>
      </main>

      <NotificationModal open={notificationsOpen} preferences={notificationPreferences} onSave={(next) => { saveNotificationPreferences(next); setNotice('Notification preferences updated.'); }} onClose={() => setNotificationsOpen(false)} />
      <ConfirmModal open={signOutOpen} title="Log out of GCare?" message="You will need to sign in again to access your account on this device." confirmLabel="Log Out" onConfirm={signOut} onClose={() => setSignOutOpen(false)} />
      <ConfirmModal open={deleteOpen} title="Delete your account?" message="This action is permanent and cannot be undone." confirmLabel="Delete Account" onConfirm={removeAccount} onClose={closeDelete} error={deleteError} confirmDisabled={deleting} extra={
        <input
          type="password"
          value={deletePassword}
          onChange={(e) => { setDeletePassword(e.target.value); setDeleteError(''); }}
          placeholder="Enter your password to confirm"
          autoComplete="current-password"
          onKeyDown={(e) => { if (e.key === 'Enter') removeAccount(); }}
        />
      } />
      <nav className="feed-nav" aria-label="Main">{NAV.map((item) => <Link key={item.to} to={item.to} className="feed-nav__item" aria-current={item.to === '/profile' ? 'page' : undefined}>{item.icon}{item.label}</Link>)}</nav>
    </div>
  );
}
