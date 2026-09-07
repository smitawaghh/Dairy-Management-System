import { Loader2 } from 'lucide-react';

/* Replaces: src/components/common/LoadingSpinner.jsx */

/**
 * @param size    'sm' | 'md' | 'lg'
 * @param label   Visible caption under the spinner; omit for icon-only use (e.g. inside a button).
 * @param inline  Renders without the centering wrapper, for use inside buttons/rows.
 */
export default function LoadingSpinner({ size = 'md', label, inline = false }) {
  const px = { sm: 16, md: 24, lg: 32 }[size] ?? 24;
  const spinner = <Loader2 className="spinner" width={px} height={px} aria-hidden="true" />;

  if (inline) return spinner;

  return (
    <div className="spinner-block" role="status" aria-live="polite">
      {spinner}
      {label && <span className="spinner-label">{label}</span>}
      {!label && <span className="sr-only">Loading</span>}
    </div>
  );
}
