import { useId } from 'react';

/* Replaces: src/components/forms/InputField.jsx */

/**
 * @param label, hint, error
 * @param as      'input' | 'textarea'. Default 'input'.
 * All other props (type, value, onChange, placeholder, required, ...) pass through to the control.
 */
export default function InputField({ label, hint, error, as = 'input', className, id, ...rest }) {
  const autoId = useId();
  const fieldId = id || autoId;
  const Element = as;

  return (
    <div className="field">
      {label && (
        <label className="field-label" htmlFor={fieldId}>
          {label}
          {rest.required && <span aria-hidden="true"> *</span>}
        </label>
      )}
      <Element
        id={fieldId}
        className={`${as === 'textarea' ? 'textarea' : 'input'}${className ? ` ${className}` : ''}`}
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
