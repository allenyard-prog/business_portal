import 'server-only';
import { connection } from 'next/server';
import { publicDatabase } from '../lib/supabase';
import { jobs } from './jobs';

export function bannerUrl(path) {
  if (!path || path.startsWith('/')) return path;
  return new URL(`/storage/v1/object/public/job-banners/${encodeURIComponent(path)}`, process.env.SUPABASE_URL).href;
}

function publicJob(row) {
  return { ...row, banner: bannerUrl(row.banner), bannerAlt: row.banner_alt, sample: row.is_sample };
}

export async function getPublishedJobs(slug) {
  // Keep the existing site available before the hosted admin migration is enabled.
  if (!process.env.SUPABASE_PUBLISHABLE_KEY) {
    return slug ? jobs.filter((job) => job.slug === slug) : jobs;
  }
  await connection();
  let query = publicDatabase().from('jobs').select('*').eq('status', 'published').order('created_at', { ascending: false });
  if (slug) query = query.eq('slug', slug);
  const { data, error } = await query;
  if (error) throw new Error('Could not load published jobs.');
  return data.map(publicJob);
}
