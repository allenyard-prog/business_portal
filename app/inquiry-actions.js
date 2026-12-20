'use server';

import { createClient } from '@supabase/supabase-js';

export async function submitInquiry(_previousState, formData) {
  const website = formData.get('website');
  if (typeof website === 'string' && website.trim()) {
    return { status: 'success' };
  }

  const name = formData.get('name');
  const email = formData.get('email');
  const message = formData.get('message');
  const values = {
    name: typeof name === 'string' ? name.trim() : '',
    email: typeof email === 'string' ? email.trim() : '',
    message: typeof message === 'string' ? message.trim() : '',
  };
  const errors = {};

  if (!values.name || values.name.length > 100) {
    errors.name = 'Enter a name between 1 and 100 characters.';
  }
  if (values.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
    errors.email = 'Enter a valid email address.';
  }
  if (!values.message || values.message.length > 3000) {
    errors.message = 'Enter a message between 1 and 3,000 characters.';
  }
  if (Object.keys(errors).length) return { status: 'invalid', errors };

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;

  if (!url || !key) {
    return { status: 'error', message: 'The contact form is temporarily unavailable. Please try again later.' };
  }

  try {
    const supabase = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
    const { error } = await supabase.from('contact_inquiries').insert(values);
    if (error) {
      console.error('Supabase inquiry insert failed', error.code);
      return { status: 'error', message: 'We couldn’t send your inquiry. Please try again later.' };
    }
    return { status: 'success' };
  } catch {
    console.error('Could not connect to Supabase for inquiry submission');
    return { status: 'error', message: 'We couldn’t send your inquiry. Please try again later.' };
  }
}
