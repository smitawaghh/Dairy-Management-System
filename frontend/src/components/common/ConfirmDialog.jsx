import { AlertTriangle } from 'lucide-react';
import Modal from './Modal';
import LoadingSpinner from './LoadingSpinner';

/* Replaces: src/components/common/ConfirmDialog.jsx */

/**
 * @param open
 * @param title
 * @param description
 * @param confirmLabel   Defaults to "Confirm".
 * @param tone           'default' | 'danger' — danger tints the icon and confirm button.
 * @param loading        Disables actions and shows a spinner on confirm.
 * @param onConfirm
 * @param onClose
 */
export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  tone = 'default',
  loading = false,
  onConfirm,
  onClose,
}) {
  return (
    <Modal
      open={open}
      onClose={loading ? undefined : onClose}
      title={title}
      size="sm"
      footer={
        <>
          <button type="button" className="btn btn-sm btn-secondary" onClick={onClose} disabled={loading}>
            Cancel
          </button>
          <button
            type="button"
            className={`btn btn-sm ${tone === 'danger' ? 'btn-danger' : 'btn-primary'}`}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? <LoadingSpinner size="sm" inline /> : confirmLabel}
          </button>
        </>
      }
    >
      <div className="confirm-body">
        {tone === 'danger' && (
          <span className="confirm-icon" aria-hidden="true">
            <AlertTriangle />
          </span>
        )}
        <p className="confirm-desc">{description}</p>
      </div>
    </Modal>
  );
}
