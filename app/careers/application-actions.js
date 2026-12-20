'use server';

import { createClient } from '@supabase/supabase-js';
import { applicationFields } from './application-fields';
import { getPublishedJobs } from './job-store';

export async function submitApplication(_previousState, formData) {
  const jobSlug = formData.get('jobSlug');
  if (typeof jobSlug !== 'string' || !/^[a-z0-9-]{1,100}$/.test(jobSlug)) {
    return { status: 'error', message: 'This role is no longer available.' };
  }

  const website = formData.get('website');
  if (typeof website === 'string' && website.trim()) return { status: 'success' };

  const application = {};
  const errors = {};
  for (const field of applicationFields) {
    const entry = formData.get(field.name);
    const value = typeof entry === 'string' ? entry.trim() : '';
    application[field.name] = value;

    if (field.options && !field.options.includes(value)) {
      errors[field.name] = 'Choose an option.';
    } else if (!value) {
      errors[field.name] = 'This field is required.';
    } else if (field.maxLength && value.length > field.maxLength) {
      errors[field.name] = `Use ${field.maxLength} characters or fewer.`;
    }
  }
  if (!errors.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(application.email)) {
    errors.email = 'Enter a valid email address.';
  }
  if (!errors.phone && (!/^[\d+().\s#xX-]+$/.test(application.phone) || application.phone.replace(/\D/g, '').length < 7)) {
    errors.phone = 'Enter a valid phone number.';
  }
  if (Object.keys(errors).length) return { status: 'invalid', errors };

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  const failure = { status: 'error', message: 'We couldn’t save your application. Please try again.' };
  if (!url || !key) return failure;

  try {
    const [job] = await getPublishedJobs(jobSlug);
    if (!job) return { status: 'error', message: 'This role is no longer available.' };
    const supabase = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
    const { error } = await supabase.from('job_applications').insert({
      ...application,
      job_slug: job.slug,
      job_title: job.title,
      is_sample: job.sample === true,
    });
    if (error) {
      if (error.code === 'P0002') return { status: 'error', message: 'This role is no longer available.' };
      console.error('Supabase job application insert failed', error.code);
      return failure;
    }
    return { status: 'success' };
  } catch {
    console.error('Could not connect to Supabase for job application submission');
    return failure;
  }
}
