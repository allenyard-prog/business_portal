'use client';

import { useActionState, useState } from 'react';
import { submitInquiry } from './inquiry-actions';

const fields = [
  { name: 'name', label: 'Name', autoComplete: 'name', maxLength: 100 },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email', maxLength: 254 },
  { name: 'message', label: 'What can we help with?', maxLength: 3000, rows: 4 },
];

export default function ContactForm() {
  const [state, action, pending] = useActionState(submitInquiry, { status: 'idle' });
  const [values, setValues] = useState({ name: '', email: '', message: '' });

  function updateValue(event) {
    const { name, value } = event.target;
    setValues((previous) => ({ ...previous, [name]: value }));
  }

  return (
    <div className="contact-form">
      <div role="status" className="form-status">
        {state.status === 'success' && (
          <div className="form-success">
            <strong>Inquiry sent.</strong>
            <p>Thanks for reaching out. We’ll reply to the email you provided.</p>
          </div>
        )}
        {state.status === 'error' && <p className="form-error">{state.message}</p>}
        {state.status === 'invalid' && <p className="form-error">Please check the highlighted fields.</p>}
      </div>
      {state.status !== 'success' && (
        <form action={action} aria-label="Send an inquiry" aria-busy={pending}>
          <fieldset disabled={pending}>
            {fields.map(({ name, label, rows, ...attributes }) => {
              const error = state.errors?.[name];
              const field = {
                ...attributes,
                id: `contact-${name}`,
                name,
                value: values[name],
                onChange: updateValue,
                required: true,
                'aria-invalid': Boolean(error),
                'aria-describedby': error ? `contact-${name}-error` : undefined,
              };

              return (
                <div className="form-field" key={name}>
                  <label htmlFor={field.id}>{label}</label>
                  {rows ? <textarea {...field} rows={rows} /> : <input {...field} />}
                  {error && <span className="form-error" id={field['aria-describedby']}>{error}</span>}
                </div>
              );
            })}
            <div hidden>
              <label htmlFor="contact-website">Website</label>
              <input id="contact-website" name="website" autoComplete="off" tabIndex={-1} />
            </div>
            <button className="button button-primary" type="submit">
              {pending ? 'Sending…' : 'Send inquiry'} <span aria-hidden="true">↗</span>
            </button>
          </fieldset>
        </form>
      )}
    </div>
  );
}
