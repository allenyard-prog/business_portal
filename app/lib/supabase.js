import 'server-only';
import { createServerClient } from '@supabase/ssr';
import { createClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export function authConfigured() {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_PUBLISHABLE_KEY && process.env.APP_URL);
}

export function publicDatabase() {
  return createClient(process.env.SUPABASE_URL, process.env.SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function sessionDatabase() {
  const jar = await cookies();
  return createServerClient(process.env.SUPABASE_URL, process.env.SUPABASE_PUBLISHABLE_KEY, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll(items) {
        try {
          for (const { name, value, options } of items) jar.set(name, value, options);
        } catch {
          // The admin proxy refreshes cookies for Server Components.
        }
      },
    },
  });
}

export async function adminSession() {
  if (!authConfigured()) return {};
  const db = await sessionDatabase();
  const { data: { user } } = await db.auth.getUser();
  if (!user?.email_confirmed_at) return { db };
  const { data: access, error } = await db.from('admin_access').select('status').eq('user_id', user.id).maybeSingle();
  if (error) throw new Error('Could not check dashboard access.');
  return { db, user, access: access?.status };
}

export async function requireAdmin() {
  const session = await adminSession();
  if (!session.user || session.access !== 'approved') redirect('/admin');
  return session.db;
}
