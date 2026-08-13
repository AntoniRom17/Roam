import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';

interface FieldShellProps { label: string; hint?: string; error?: string; required?: boolean; id: string; children: ReactNode; }
function FieldShell({ label, hint, error, required, id, children }: FieldShellProps) {
  return <label className="field" htmlFor={id}>
    <span className="field__label">{label}{required && <span aria-hidden="true"> *</span>}</span>
    {children}
    {error ? <span className="field__error" id={`${id}-error`}>{error}</span> : hint ? <span className="field__hint">{hint}</span> : null}
  </label>;
}

export function TextField({ label, hint, error, required, className = '', ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string; error?: string }) {
  const generated = useId(); const id = props.id ?? generated;
  return <FieldShell {...{ label, hint, error, required, id }}><input className={`field__control ${className}`} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} required={required} {...props} id={id} /></FieldShell>;
}

export function TextAreaField({ label, hint, error, required, className = '', ...props }: TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; hint?: string; error?: string }) {
  const generated = useId(); const id = props.id ?? generated;
  return <FieldShell {...{ label, hint, error, required, id }}><textarea className={`field__control field__textarea ${className}`} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} required={required} {...props} id={id} /></FieldShell>;
}

export function SelectField({ label, hint, error, required, className = '', children, ...props }: SelectHTMLAttributes<HTMLSelectElement> & { label: string; hint?: string; error?: string }) {
  const generated = useId(); const id = props.id ?? generated;
  return <FieldShell {...{ label, hint, error, required, id }}><select className={`field__control ${className}`} aria-invalid={Boolean(error)} required={required} {...props} id={id}>{children}</select></FieldShell>;
}
