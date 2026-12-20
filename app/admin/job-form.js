'use client';

import { useActionState, useState } from 'react';
import { saveJob } from './actions';
import { jobStatuses } from './constants';

export default function JobForm({ job }) {
  const [state, action, pending] = useActionState(saveJob, {});
  const [values, setValues] = useState({
    slug: '',
    title: job?.title ?? '',
    team: job?.team ?? '',
    location: job?.location ?? '',
    engagement: job?.engagement ?? '',
    summary: job?.summary ?? '',
    responsibilities: job?.responsibilities.join('\n') ?? '',
    qualifications: job?.qualifications.join('\n') ?? '',
    banner_alt: job?.banner_alt ?? '',
    status: job?.status ?? 'draft',
  });

  function field(name) {
    return {
      name,
      value: values[name],
      onChange: (event) => {
        const { value } = event.target;
        setValues((previous) => ({ ...previous, [name]: value }));
      },
    };
  }

  return <form className="admin-form" action={action}>
    {state.error && <p role="alert" className="admin-notice admin-notice-error">{state.error}</p>}
    <fieldset disabled={pending}>
      {job ? <input type="hidden" name="existingSlug" value={job.slug} /> :
        <label>URL slug <small>Use lowercase letters, numbers, and hyphens.</small>
          <input {...field('slug')} required maxLength="100" pattern="[a-z0-9]+(-[a-z0-9]+)*" placeholder="software-engineer" />
        </label>}
      <label>Job title<input {...field('title')} required maxLength="200" /></label>
      <div className="admin-field-row">
        <label>Team<input {...field('team')} required maxLength="120" /></label>
        <label>Location<input {...field('location')} required maxLength="120" /></label>
        <label>Engagement<input {...field('engagement')} required maxLength="120" /></label>
      </div>
      <section className="admin-form-section" aria-labelledby="admin-job-description">
        <h3 id="admin-job-description">Description</h3>
        <label>Summary<textarea {...field('summary')} required rows="3" maxLength="1500" /></label>
        <label>Responsibilities <small>One per line</small><textarea {...field('responsibilities')} required rows="5" maxLength="15030" /></label>
        <label>Qualifications <small>One per line</small><textarea {...field('qualifications')} required rows="5" maxLength="15030" /></label>
      </section>
      <section className="admin-form-section" aria-labelledby="admin-job-publishing">
        <h3 id="admin-job-publishing">Publishing</h3>
        <label>{job?.banner ? 'Replace banner' : 'Upload banner'} <small>Publishing requires a JPEG, PNG, or WebP banner up to 4 MB.</small>
          <input name="banner_file" type="file" accept="image/jpeg,image/png,image/webp" />
        </label>
        <label>Banner alt text<input {...field('banner_alt')} maxLength="200" /></label>
        <label>Status<select {...field('status')}>
          {Object.entries(jobStatuses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select></label>
      </section>
      <button className="button button-primary">{pending ? 'Saving…' : 'Save job'}</button>
    </fieldset>
  </form>;
}
