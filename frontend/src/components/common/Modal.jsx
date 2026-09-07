import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

/* Replaces: src/components/common/Modal.jsx */

/**
 * @param open      Controls mount/visibility.
 * @param onClose   Called on Escape, backdrop click, or the × button.
 * @param title     Header text.
 * @param footer    Optional node, typically the form's Cancel/Save buttons.
 * @param size      'sm' | 'md' | 'lg'
 */
export default function Modal({ open, onClose, title, footer, size = 'md', children }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', onKeyDown);

    const previouslyFocused = document.activeElement;
    dialogRef.current?.focus();

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="modal-scrim" onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}>
      <div
        className={`modal modal-${size}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        ref={dialogRef}
        tabIndex={-1}
      >
        <div className="modal-head">
          <h2 className="modal-title" id="modal-title">
            {title}
          </h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close dialog">
            <X />
          </button>
        </div>

        <div className="modal-body">{children}</div>

        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>
  );
}
