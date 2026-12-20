'use client';

import { useActionState, useState } from 'react';
import { applicationFields } from './application-fields';
import { submitApplication } from './application-actions';

export default function ApplicationForm({ jobSlug }) {
  const [state, action, pending] = useActionState(submitApplication, { status: 'idle' });
  const [values, setValues] = useState({});

  function updateValue(event) {
    const { name, value } = event.target;
    setValues((previous) => ({ ...previous, [name]: value }));
  }

  return (
    <div className="application-form">
      <div role="status" className="form-status">
        {state.status === 'success' && <p className="application-confirmation"><strong>Application received.</strong> Thank you for applying.</p>}
        {state.status === 'invalid' && <p className="form-error">Please review the highlighted fields.</p>}
        {state.status === 'error' && <p className="form-error">{state.message}</p>}
      </div>
      {state.status !== 'success' && (
        <form action={action} aria-label="Job application" aria-busy={pending}>
          <input type="hidden" name="jobSlug" value={jobSlug} />
          <p className="application-help">All fields are required. We use your information to review your application and contact you about this role.</p>
          <fieldset disabled={pending}>
            {applicationFields.map(({ name, label, options, wide, rows, hint, ...attributes }) => {
              const id = `application-${name}`;
              const error = state.errors?.[name];
              const description = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ');
              const field = {
                ...attributes,
                id,
                name,
                value: values[name] ?? '',
                onChange: updateValue,
                required: true,
                'aria-invalid': Boolean(error),
                'aria-describedby': description || undefined,
              };

              return (
                <div className={wide ? 'form-field application-wide' : 'form-field'} key={name}>
                  <label htmlFor={id}>{label}</label>
                  {options ? (
                    <select {...field}>
                      <option value="">Select an option</option>
                      {options.map((option) => <option key={option}>{option}</option>)}
                    </select>
                  ) : rows ? <textarea {...field} rows={rows} /> : <input {...field} />}
                  {hint && <span id={`${id}-hint`} className="application-help">{hint}</span>}
                  {error && <span id={`${id}-error`} className="form-error">{error}</span>}
                </div>
              );
            })}
            <div hidden>
              <label htmlFor="application-website">Website</label>
              <input id="application-website" name="website" autoComplete="off" tabIndex={-1} />
            </div>
            <button className="button button-primary application-wide" type="submit">{pending ? 'Submitting…' : 'Submit application'} <span aria-hidden="true">↗</span></button>
          </fieldset>
        </form>
      )}
    </div>
  );
}
