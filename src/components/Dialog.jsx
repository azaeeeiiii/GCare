import { useEffect, useRef, useState } from 'react';

let push = null;

/** await confirmDialog({ title, message, confirmLabel, danger }) -> true | false */
export function confirmDialog(opts) {
  return new Promise((resolve) => {
    if (!push) return resolve(window.confirm(opts.message || opts.title));
    push({ ...opts, resolve });
  });
}

/** await promptDialog({ title, message, placeholder }) -> string | null */
export function promptDialog(opts) {
  return new Promise((resolve) => {
    if (!push) return resolve(window.prompt(opts.message || opts.title));
    push({ ...opts, input: true, resolve });
  });
}

export default function DialogHost() {
  const [d, setD] = useState(null);
  const [value, setValue] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    push = (next) => { setValue(''); setD(next); };
    return () => { push = null; };
  }, []);

  useEffect(() => {
    if (!d) return undefined;
    const onKey = (e) => e.key === 'Escape' && close(d.input ? null : false);
    window.addEventListener('keydown', onKey);
    if (d.input) inputRef.current?.focus();
    return () => window.removeEventListener('keydown', onKey);
  });

  function close(result) {
    d.resolve(result);
    setD(null);
  }

  if (!d) return null;

  return (
    <div className="dlg" role="presentation" onClick={() => close(d.input ? null : false)}>
      <div className="dlg__box" role="dialog" aria-modal="true" aria-label={d.title} onClick={(e) => e.stopPropagation()}>
        <h2 className="dlg__title">{d.title}</h2>
        {d.message && <p className="dlg__msg">{d.message}</p>}
        {d.input && (
          <input
            ref={inputRef}
            className="dlg__input"
            placeholder={d.placeholder || ''}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && close(value)}
          />
        )}
        <div className="dlg__actions">
          <button type="button" className="dlg__btn" onClick={() => close(d.input ? null : false)}>
            {d.cancelLabel || 'Cancel'}
          </button>
          <button
            type="button"
            className={`dlg__btn ${d.danger ? 'dlg__btn--danger' : 'dlg__btn--primary'}`}
            onClick={() => close(d.input ? value : true)}
          >
            {d.confirmLabel || 'OK'}
          </button>
        </div>
      </div>
    </div>
  );
}