import { useState, type InputHTMLAttributes } from 'react';

interface FormFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  error?: string;
  hint?: string;
}

export function FormField({ id, label, error, hint, type, ...props }: FormFieldProps) {
  const [visible, setVisible] = useState(false);
  const password = type === 'password';
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;
  return <div className="form-field">
    <label htmlFor={id}>{label}</label>
    {hint && <p id={`${id}-hint`} className="field-hint">{hint}</p>}
    <div className="input-wrap">
      <input {...props} id={id} type={password && visible ? 'text' : type}
        aria-invalid={Boolean(error)} aria-describedby={describedBy} />
      {password && <button type="button" className="password-toggle" disabled={props.disabled}
        aria-label={`${visible ? 'Ocultar' : 'Mostrar'} ${label.toLowerCase()}`}
        aria-controls={id} aria-pressed={visible} onClick={() => setVisible(!visible)}>
        {visible ? 'Ocultar' : 'Mostrar'}
      </button>}
    </div>
    {error && <p id={`${id}-error`} className="field-error">{error}</p>}
  </div>;
}
