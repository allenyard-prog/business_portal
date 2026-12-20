'use server';

import { randomUUID } from 'node:crypto';
import sharp from 'sharp';
import { redirect } from 'next/navigation';
import { requireAdmin } from '../lib/supabase';
import { applicationStatuses, jobStatuses } from './constants';

const uuid = /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i;
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const read = (form, key) => {
  const value = form.get(key);
  return typeof value === 'string' ? value.trim() : '';
};

export async function updateApplication(form) {
  const db = await requireAdmin();
  const id = read(form, 'id');
  const status = read(form, 'status');
  if (!uuid.test(id) || !Object.hasOwn(applicationStatuses, status)) redirect('/admin/applications?notice=invalid');
  const { data, error } = await db.from('job_applications').update({ status }).eq('id', id).select('id').maybeSingle();
  redirect(`/admin/applications?id=${id}&notice=${error || !data ? 'failed' : 'saved'}`);
}

export async function updateAccess(form) {
  const db = await requireAdmin();
  const id = read(form, 'user_id');
  const status = read(form, 'status');
  if (!uuid.test(id) || !['approved', 'rejected', 'revoked'].includes(status)) redirect('/admin/users?notice=invalid');
  const { error } = await db.rpc('set_admin_access', { target_user: id, next_status: status });
  redirect(`/admin/users?notice=${error?.code === '23514' ? 'last-admin' : error ? 'failed' : 'saved'}`);
}

export async function saveJob(_state, form) {
  const db = await requireAdmin();
  const existingSlug = read(form, 'existingSlug');
  const slug = existingSlug || read(form, 'slug');
  const textLimits = { title: 200, team: 120, location: 120, engagement: 120, summary: 1500, banner_alt: 200 };
  const job = { status: read(form, 'status') };
  if (!slugPattern.test(slug) || slug.length > 100 || !Object.hasOwn(jobStatuses, job.status)) {
    return { error: 'Enter a valid job URL slug and status.' };
  }
  for (const [field, max] of Object.entries(textLimits)) {
    job[field] = read(form, field);
    if ((field !== 'banner_alt' && !job[field]) || job[field].length > max) {
      return { error: 'Complete the job details within the field limits.' };
    }
  }
  for (const field of ['responsibilities', 'qualifications']) {
    job[field] = read(form, field).split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
    if (!job[field].length || job[field].length > 30 || job[field].some((line) => line.length > 500)) {
      return { error: 'Enter 1 to 30 responsibilities and qualifications, one per line, up to 500 characters each.' };
    }
  }
  const file = form.get('banner_file');
  if (file instanceof File && file.size) {
    if (file.size > 4 * 1024 * 1024 || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      return { error: 'Choose a JPEG, PNG, or WebP image up to 4 MB.' };
    }
    let banner;
    try {
      const image = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 25_000_000 });
      if (!['jpeg', 'png', 'webp'].includes((await image.metadata()).format)) throw new Error('Invalid format');
      banner = await image.rotate().resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 85 }).toBuffer();
    } catch {
      return { error: 'The banner could not be processed. Try a different image.' };
    }
    job.banner = `${randomUUID()}.webp`;
    const { error } = await db.storage.from('job-banners').upload(job.banner, banner, { contentType: 'image/webp' });
    if (error) return { error: 'The banner could not be uploaded.' };
  } else if (job.status === 'published') {
    if (!existingSlug) return { error: 'Upload a banner before publishing.' };
    const { data, error } = await db.from('jobs').select('banner').eq('slug', slug).maybeSingle();
    if (error || !data?.banner) return { error: 'Upload a banner before publishing.' };
  }
  const query = existingSlug ? db.from('jobs').update(job).eq('slug', slug) : db.from('jobs').insert({ ...job, slug });
  const { data, error } = await query.select('slug').maybeSingle();
  if (error || !data) return { error: error?.code === '23505' ? 'That job URL is already in use.' : 'The job could not be saved.' };
  redirect(`/admin/jobs?job=${encodeURIComponent(slug)}&notice=saved`);
}
