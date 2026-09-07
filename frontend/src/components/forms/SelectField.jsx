import { useId } from 'react';

/* Replaces: src/components/forms/SelectField.jsx */

/**
 * @param label, hint, error
 * @param options  [{ value, label }] or plain strings.
 * @param placeholder  Rendered as a disabled first option when set.
 * All other props (value, onChange, required, ...) pass through to the <select>.
 */
export default function SelectField({ label, hint, error, options, placeholder, id, ...rest }) {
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
      <select
        id={fieldId}
        className="select"
        aria-invalid={!!error}
        aria-describedby={error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined}
        {...rest}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((opt) => {
          const value = typeof opt === 'string' ? opt : opt.value;
          const label2 = typeof opt === 'string' ? opt : opt.label;
          return (
            <option key={value} value={value}>
              {label2}
            </option>
          );
        })}
      </select>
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
