import { useId } from 'react';

/* Replaces: src/components/forms/DateField.jsx
   Thin wrapper over <input type="date"> — the native picker already gives
   us a11y and keyboard support for free. Value/onChange stay plain
   "YYYY-MM-DD" strings, exactly what every backend endpoint expects. */

export default function DateField({ label, hint, error, id, ...rest }) {
  const autoId = useId();
  const fieldId = id || autoId;

  return (
    <div className="field">
      {label && (
        <label className="field-label" htmlFor={fieldId}>
          {label}
          {rest.required && <span aria-hidden="true"> *</span>}
        </label>
      )}
      <input
        type="date"
        id={fieldId}
        className="input"
        aria-invalid={!!error}
        aria-describedby={error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined}
        {...rest}
      />
      {error ? (
        <span className="field-error" id={`${fieldId}-error`}>
          {error}
        </span>
      ) : (
        hint && (
          <span className="field-hint" id={`${fieldId}-hint`}>
            {hint}
          </span>
        )
      )}
    </div>
  );
}
