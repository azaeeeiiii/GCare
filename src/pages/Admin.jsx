import { useEffect, useState } from 'react';
import { FeedHeader } from '../components/Header';
import BottomNav from '../components/BottomNav';
import { confirmDialog } from '../components/Dialog';
import { useUser } from '../lib/auth';
import {
  STATUS,
  categoryOf,
  deleteReport,
  fileToDataUrl,
  formatDateTime,
  resolveReport,
  setReportStatus,
  submitWipProof,
  useReportsState,
} from '../lib/reports';

function ProofForm({ label, emptyMsg, onSubmit }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function send() {
    if (!file) return setError(emptyMsg);
    setBusy(true);
    setError('');
    try {
      const photo = await fileToDataUrl(file);
      const res = await onSubmit(photo, note);
      if (!res.ok) setError(res.error);
      else { setFile(null); setPreview(''); setNote(''); }
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  }

  return (
    <div className="adm-proof">
      <span className="adm-proof__label">{label}</span>
      <div className="adm-proof__file">
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => {
            const f = e.target.files?.[0] || null;
            setFile(f);
            setPreview(f ? URL.createObjectURL(f) : '');
            setError('');
          }}
        />
      </div>
      {preview && <img src={preview} alt="Proof preview" className="adm-proof__preview" />}
      <textarea
        rows={2}
        maxLength={500}
        placeholder="Short note (what was done)"
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />
      {error && <span className="adm-proof__error" role="alert">{error}</span>}
      <button type="button" className="adm-btn adm-btn--primary" disabled={busy} onClick={send}>
        {busy ? 'Uploading…' : 'Submit proof'}
      </button>
    </div>
  );
}

export default function Admin() {
  const user = useUser();
  const { reports, loading } = useReportsState();

  useEffect(() => {
    document.title = 'Admin – GCare';
  }, []);

  async function remove(r) {
    const ok = await confirmDialog({
      title: 'Delete this report?',
      message: `"${r.title}" will be permanently deleted. This cannot be undone.`,
      confirmLabel: 'Delete',
      danger: true,
    });
    if (!ok) return;
    deleteReport(r.id);
  }

  return (
    <div className="feed">
      <FeedHeader user={user} />
      <main className="feed__main rpt-main">
        <section className="rpt" aria-label="Admin">
          <h1 className="rpt__title">Admin: Reports</h1>
          <p className="rpt__sub">Upload a photo of the work in progress, then upload the final photo to mark the report Resolved.</p>

          <div className="adm-list">
            {loading && <p className="rempty">Loading reports…</p>}
            {!loading && reports.length === 0 && <p className="rempty">No reports yet.</p>}

            {reports.map((r) => {
              const canWip = r.status === 'review' && !r.wipProofUrl;
              const canResolve = r.status === 'review' && !!r.wipProofUrl;

              return (
                <article key={r.id} className="adm-row">
                  {r.photo
                    ? <img src={r.photo} alt="" className="adm-row__img" />
                    : <span className="adm-row__img" aria-hidden="true" />}

                  <div className="adm-row__main">
                    <h2 className="adm-row__title">{r.title}</h2>
                    <span className="adm-row__meta">{categoryOf(r.category).label} · {r.location}</span>
                    <span className="adm-row__meta">By <strong>{r.authorName}</strong> · {formatDateTime(r.createdAt)}</span>
                    <p className="adm-row__summary">{r.summary}</p>

                    {r.wipProofUrl && (
                      <div className="adm-block">
                        <div className="adm-block__head">
                          Work in Progress proof
                          {r.wipProofAt && <time>{formatDateTime(r.wipProofAt)}</time>}
                        </div>
                        <img src={r.wipProofUrl} alt="Work in progress proof" className="adm-block__img" />
                        {r.wipProofNote && <p className="adm-block__note">{r.wipProofNote}</p>}
                      </div>
                    )}

                    {r.status === 'resolved' && r.proofUrl && (
                      <div className="adm-block">
                        <div className="adm-block__head">
                          Resolution proof
                          {r.resolvedAt && <time>{formatDateTime(r.resolvedAt)}</time>}
                        </div>
                        <img src={r.proofUrl} alt="Resolution proof" className="adm-block__img" />
                        {r.proofNote && <p className="adm-block__note">{r.proofNote}</p>}
                      </div>
                    )}

                    {canWip && (
                      <ProofForm
                        label="Upload a photo of the work in progress"
                        emptyMsg="Please choose a photo of the work in progress."
                        onSubmit={(photo, note) => submitWipProof(r.id, photo, note)}
                      />
                    )}

                    {canResolve && (
                      <ProofForm
                        label="Upload the final photo to resolve this report"
                        emptyMsg="Please choose a photo of the finished work."
                        onSubmit={(photo, note) => resolveReport(r.id, photo, note)}
                      />
                    )}
                  </div>

                  <div className="adm-row__actions">
                    <span className={`rbadge rbadge--${r.status}`}>{STATUS[r.status].label}</span>

                    {r.status === 'pending' && (
                      <>
                        <span className="adm-row__hint">Not started yet.</span>
                        <button type="button" className="adm-btn adm-btn--primary" onClick={() => setReportStatus(r.id, 'review')}>
                          Start work
                        </button>
                      </>
                    )}

                    {r.status === 'review' && (
                      <span className="adm-row__hint">
                        {r.wipProofUrl ? 'Add the final photo to resolve.' : 'Waiting for the work in progress photo.'}
                      </span>
                    )}

                    {r.status === 'resolved' && (
                      <span className="adm-row__hint">Resolved and verified.</span>
                    )}

                    <button type="button" className="adm-btn adm-btn--danger" onClick={() => remove(r)}>Delete</button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </main>
      <BottomNav />
    </div>
  );
}