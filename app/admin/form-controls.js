'use client';

import { useId, useState } from 'react';
import { useFormStatus } from 'react-dom';

export function PasswordField({ label = 'Password', name = 'password', autoComplete, minLength, hint }) {
  const id = useId();
  const [visible, setVisible] = useState(false);

  return <div className="admin-field">
    <label htmlFor={id}>{label}</label>
    <div className="admin-password">
      <input id={id} required name={name} type={visible ? 'text' : 'password'} autoComplete={autoComplete}
        minLength={minLength} aria-describedby={hint ? `${id}-hint` : undefined} />
      <button type="button" aria-controls={id} aria-label={`${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
        onClick={() => setVisible((current) => !current)}>{visible ? 'Hide' : 'Show'}</button>
    </div>
    {hint && <small id={`${id}-hint`}>{hint}</small>}
  </div>;
}

export function SubmitButton({ children, pendingLabel = 'Saving…', className = 'button button-primary', name, value }) {
  const { pending, data } = useFormStatus();
  const active = pending && (!name || data?.get(name) === value);
  return <button type="submit" className={className} name={name} value={value} disabled={pending}>
    {active ? pendingLabel : children}
  </button>;
}
