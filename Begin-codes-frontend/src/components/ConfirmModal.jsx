import { createPortal } from 'react-dom';

export default function ConfirmModal({ open, title, message, confirmLabel = 'Delete', busy, onCancel, onConfirm }) {
  if (!open) return null;
  return createPortal(
    <div className="modal d-block" tabIndex={-1} role="dialog" aria-modal="true" onClick={busy ? undefined : onCancel}>
      <div className="modal-dialog modal-dialog-centered" role="document" onClick={(e) => e.stopPropagation()}>
        <div className="modal-content">
          <div className="modal-header border-0 pb-0">
            <h5 className="modal-title h6">{title}</h5>
            <button type="button" className="btn-close" aria-label="Close" onClick={onCancel} disabled={busy} />
          </div>
          <div className="modal-body">
            <p className="mb-0" style={{ color: 'var(--bc-muted)' }}>{message}</p>
          </div>
          <div className="modal-footer border-0 pt-0">
            <button type="button" className="btn btn-outline-secondary" onClick={onCancel} disabled={busy}>
              Cancel
            </button>
            <button type="button" className="btn btn-danger" onClick={onConfirm} disabled={busy}>
              {busy ? (
                <>
                  <span className="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true" />
                  Deleting…
                </>
              ) : (
                confirmLabel
              )}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
