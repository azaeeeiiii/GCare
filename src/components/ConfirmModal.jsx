// Displays a confirmation modal for actions, with confirm,
// cancel, and error handling options.

import { btn, useDialog } from './ui';

export default function ConfirmModal({
  open, title, message, confirmLabel, onConfirm, onClose, error = '', confirmDisabled = false, extra = null,
}) {
  const { ref, onMouseDown, onClick } = useDialog(open, onClose);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onMouseDown={onMouseDown}
      onClick={onClick}
      aria-labelledby="confirmTitle"
      className="confirm-modal"
    >
      <header className="confirm-modal__header">
        <div>
          <h2 id="confirmTitle">{title}</h2>
          <p>{message}</p>
          {extra && <div className="confirm-modal__extra">{extra}</div>}
          {error && <p className="confirm-modal__error" role="alert">{error}</p>}
        </div>
        <button type="button" onClick={onClose} aria-label="Close" className="confirm-modal__close">&times;</button>
      </header>
      <footer className="confirm-modal__footer">
        <button type="button" className={btn('outlineDark')} onClick={onClose}>Cancel</button>
        <button type="button" className="confirm-modal__confirm" onClick={onConfirm} disabled={confirmDisabled}>{confirmDisabled ? 'Working...' : confirmLabel}</button>
      </footer>
    </dialog>
  );
}
