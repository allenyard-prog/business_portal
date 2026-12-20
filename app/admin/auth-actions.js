'use server';

import { redirect } from 'next/navigation';
import { authConfigured, sessionDatabase } from '../lib/supabase';

function emailFrom(form) {
  const value = form.get('email');
  return typeof value === 'string' ? value.trim().toLowerCase() : '';
}

function validPassword(value) {
  return typeof value === 'string' && value.length >= 12 && new TextEncoder().encode(value).length <= 72;
}

export async function signIn(form) {
  if (!authConfigured()) redirect('/admin');
  const email = emailFrom(form);
  const password = form.get('password');
  if (!email || typeof password !== 'string') redirect('/admin?message=signin');
  const db = await sessionDatabase();
  const { error } = await db.auth.signInWithPassword({ email, password });
  if (error) redirect('/admin?message=signin');
  const request = await db.rpc('request_admin_access');
  if (request.error) redirect('/admin?message=access');
  redirect('/admin');
}

export async function signUp(form) {
  if (!authConfigured()) redirect('/admin');
  const email = emailFrom(form);
  const password = form.get('password');
  if (!email || !validPassword(password)) redirect('/admin?mode=signup&message=password');
  const db = await sessionDatabase();
  await db.auth.signUp({ email, password, options: { emailRedirectTo: new URL('/admin/confirm', process.env.APP_URL).href } });
  redirect('/admin?message=signup');
}

export async function forgotPassword(form) {
  if (!authConfigured()) redirect('/admin');
  const email = emailFrom(form);
  if (email) {
    const db = await sessionDatabase();
    await db.auth.resetPasswordForEmail(email, { redirectTo: new URL('/admin/reset', process.env.APP_URL).href });
  }
  redirect('/admin?message=recovery');
}

export async function confirmEmail(form) {
  if (!authConfigured()) redirect('/admin');
  const token = form.get('token');
  const code = form.get('code');
  if (!token && !code) redirect('/admin?message=expired');
  const db = await sessionDatabase();
  const { error } = typeof code === 'string' && code
    ? await db.auth.exchangeCodeForSession(code)
    : await db.auth.verifyOtp({ token_hash: token, type: 'email' });
  if (error) redirect('/admin?message=expired');
  const result = await db.rpc('request_admin_access');
  if (result.error) redirect('/admin?message=access');
  redirect('/admin');
}

export async function resetPassword(form) {
  if (!authConfigured()) redirect('/admin');
  const token = form.get('token');
  const code = form.get('code');
  const password = form.get('password');
  if (!token && !code) redirect('/admin?message=expired');
  if (!validPassword(password) || password !== form.get('confirmation')) {
    const query = new URLSearchParams({ ...(code ? { code } : { token_hash: token }), message: 'password' });
    redirect(`/admin/reset?${query}`);
  }
  const db = await sessionDatabase();
  if (typeof code === 'string' && code) {
    const { data, error } = await db.auth.exchangeCodeForSession(code);
    if (error || data.redirectType !== 'recovery') {
      if (!error) await db.auth.signOut({ scope: 'local' });
      redirect('/admin?message=expired');
    }
  } else {
    const { error } = await db.auth.verifyOtp({ token_hash: token, type: 'recovery' });
    if (error) redirect('/admin?message=expired');
  }
  const result = await db.auth.updateUser({ password });
  await db.auth.signOut({ scope: 'global' });
  redirect(result.error ? '/admin?message=reset-failed' : '/admin?message=reset');
}

export async function signOut() {
  if (authConfigured()) {
    const db = await sessionDatabase();
    await db.auth.signOut({ scope: 'local' });
  }
  redirect('/admin');
}
