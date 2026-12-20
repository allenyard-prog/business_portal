import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireAdmin } from '../../lib/supabase';
import { applicationFields } from '../../careers/application-fields';
import { bannerUrl } from '../../careers/job-store';
import { signOut } from '../auth-actions';
import { updateAccess, updateApplication } from '../actions';
import { accessTransitions, applicationStatuses, jobStatuses } from '../constants';
import JobForm from '../job-form';
import { SubmitButton } from '../form-controls';

const sections = {
  applications: { title: 'Applications', description: 'Review candidate submissions and update their hiring status.' },
  jobs: { title: 'Jobs', description: 'Create, publish, and archive listings on the careers page.' },
  users: { title: 'Users', description: 'Review requests and manage who can access Wonderhow Admin.' },
};
const notices = {
  saved: 'Changes saved.',
  invalid: 'Check the submitted values and try again.',
  failed: 'The change could not be saved. Refresh and try again.',
  'last-admin': 'At least one approved admin must retain access.',
};
const pageSize = 25;
const uuid = /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i;

function Pages({ section, page, hasNext, filters = {} }) {
  if (page === 1 && !hasNext) return null;
  const href = (number) => `/admin/${section}?${new URLSearchParams({ ...filters, page: number })}`;
  return <nav className="admin-pagination" aria-label="Pagination">
    {page > 1 && <Link className="button button-outline" href={href(page - 1)} prefetch={false}>Previous</Link>}
    <span>Page {page}</span>
    {hasNext && <Link className="button button-outline" href={href(page + 1)} prefetch={false}>Next</Link>}
  </nav>;
}

function Status({ value, children }) {
  return <span className="admin-status" data-status={value}>{children}</span>;
}

function EmptyState({ title, children }) {
  return <div className="admin-empty">
    <h2>{title}</h2>
    {children && <p>{children}</p>}
  </div>;
}

async function Applications({ db, params, page, start }) {
  const status = Object.hasOwn(applicationStatuses, params.status) ? params.status : '';
  const slug = typeof params.job === 'string' && /^[a-z0-9-]{1,100}$/.test(params.job) ? params.job : '';
  let listing = db.from('job_applications').select('id,name,job_slug,job_title,status,is_sample,created_at')
    .order('created_at', { ascending: false }).order('id', { ascending: false }).range(start, start + pageSize);
  if (status) listing = listing.eq('status', status);
  if (slug) listing = listing.eq('job_slug', slug);
  const detail = typeof params.id === 'string' && uuid.test(params.id)
    ? db.from('job_applications').select('*').eq('id', params.id).maybeSingle()
    : { data: null };
  const [records, jobs, selected] = await Promise.all([listing, db.from('jobs').select('slug,title').order('title'), detail]);
  if (records.error || jobs.error || selected.error) throw new Error('Could not load applications.');
  const filters = { ...(status && { status }), ...(slug && { job: slug }), page };
  const application = selected.data;
  return <>
    <form method="get" className="admin-toolbar admin-filters" aria-label="Filter applications">
      <label>Job<select name="job" defaultValue={slug}>
        <option value="">All jobs</option>
        {jobs.data.map((job) => <option key={job.slug} value={job.slug}>{job.title}</option>)}
      </select></label>
      <label>Status<select name="status" defaultValue={status}>
        <option value="">All statuses</option>
        {Object.entries(applicationStatuses).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
      </select></label>
      <button className="button button-outline">Apply filters</button>
      {(status || slug) && <Link className="admin-inline-link" href="/admin/applications" prefetch={false}>Clear filters</Link>}
    </form>
    {application && <section id="application-details" className="admin-card" aria-labelledby="applicant-name">
      <div className="admin-heading">
        <div>
          <h2 id="applicant-name">{application.name}</h2>
          <p>{application.job_title}{application.is_sample && ' · Sample'}</p>
        </div>
        <Link className="button button-outline" href={`/admin/applications?${new URLSearchParams(filters)}`} prefetch={false}>Close details</Link>
      </div>
      <form action={updateApplication} className="admin-toolbar">
        <input type="hidden" name="id" value={application.id} />
        <label>Status<select name="status" defaultValue={application.status}>
          {Object.entries(applicationStatuses).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select></label>
        <SubmitButton>Save status</SubmitButton>
      </form>
      <dl className="admin-details">{applicationFields.filter(({ name }) => name !== 'name').map(({ name, label }) =>
        <div key={name} className={name === 'bio' ? 'admin-detail-wide' : undefined}><dt>{label}</dt><dd>{application[name]}</dd></div>)}</dl>
    </section>}
    {records.data.length ? <div className="admin-table admin-table-stacked"><table role="table" aria-label="Application results">
      <thead role="rowgroup"><tr role="row"><th role="columnheader" scope="col">Applicant</th><th role="columnheader" scope="col">Job</th><th role="columnheader" scope="col">Status</th><th role="columnheader" scope="col">Received (UTC)</th></tr></thead>
      <tbody role="rowgroup">{records.data.slice(0, pageSize).map((row) => <tr role="row" key={row.id} data-selected={application?.id === row.id || undefined}>
        <td role="cell"><Link className="admin-inline-link" prefetch={false} href={`/admin/applications?${new URLSearchParams({ ...filters, id: row.id })}#application-details`} aria-current={application?.id === row.id ? 'true' : undefined}>{row.name}</Link></td>
        <td role="cell" className="admin-table-secondary">{row.job_title}{row.is_sample && <span className="admin-sample">Sample</span>}</td>
        <td role="cell" className="admin-table-status"><Status value={row.status}>{applicationStatuses[row.status]}</Status></td>
        <td role="cell" className="admin-table-date"><time dateTime={row.created_at}>{row.created_at.slice(0, 10)}</time></td>
      </tr>)}</tbody>
    </table></div> : <EmptyState title={status || slug ? 'No matching applications' : 'No applications yet'}>
      {status || slug ? 'Try a different job or status.' : 'New submissions from the careers page will appear here.'}
    </EmptyState>}
    <Pages section="applications" page={page} filters={{ status, job: slug }} hasNext={records.data.length > pageSize} />
  </>;
}

async function Jobs({ db, params, page, start }) {
  const selected = params.job;
  const query = typeof selected === 'string' && /^[a-z0-9-]{1,100}$/.test(selected)
    ? db.from('jobs').select('*').eq('slug', selected).maybeSingle() : { data: null };
  const [records, job] = await Promise.all([
    db.from('jobs').select('slug,title,status,is_sample').order('created_at', { ascending: false }).order('slug').range(start, start + pageSize),
    query,
  ]);
  if (records.error || job.error) throw new Error('Could not load jobs.');
  return <>
    {(job.data || params.new === '1') && <section id="job-editor" className="admin-card" aria-labelledby="job-editor-title">
      <div className="admin-heading">
        <h2 id="job-editor-title">{job.data ? `Edit ${job.data.title}` : 'New job'}</h2>
        <Link className="button button-outline" href={page > 1 ? `/admin/jobs?page=${page}` : '/admin/jobs'} prefetch={false}>Close editor</Link>
      </div>
      {job.data?.banner && <img className="admin-banner" src={bannerUrl(job.data.banner)} alt={job.data.banner_alt} />}
      <JobForm key={job.data?.slug ?? 'new'} job={job.data} />
    </section>}
    {records.data.length ? <div className="admin-table" role="region" aria-label="Job listings" tabIndex={0}><table>
      <thead><tr><th scope="col">Job</th><th scope="col">Status</th></tr></thead>
      <tbody>{records.data.slice(0, pageSize).map((row) => <tr key={row.slug} data-selected={job.data?.slug === row.slug || undefined}>
        <td><Link className="admin-inline-link" href={`/admin/jobs?${new URLSearchParams({ job: row.slug, ...(page > 1 && { page }) })}#job-editor`}
          prefetch={false} aria-current={job.data?.slug === row.slug ? 'true' : undefined}>{row.title}</Link>{row.is_sample && <span className="admin-sample">Sample</span>}</td>
        <td><Status value={row.status}>{jobStatuses[row.status]}</Status></td>
      </tr>)}</tbody>
    </table></div> : <EmptyState title="No jobs yet">Create a listing to start hiring.</EmptyState>}
    <Pages section="jobs" page={page} hasNext={records.data.length > pageSize} />
  </>;
}

async function Users({ db, page, start }) {
  const { data, error } = await db.from('admin_access').select('user_id,email,status,requested_at')
    .order('requested_at', { ascending: false }).order('user_id').range(start, start + pageSize);
  if (error) throw new Error('Could not load access requests.');
  return <>
    {data.length ? <div className="admin-table admin-table-stacked"><table role="table" aria-label="Admin user requests">
      <thead role="rowgroup"><tr role="row"><th role="columnheader" scope="col">Email</th><th role="columnheader" scope="col">Access</th><th role="columnheader" scope="col">Requested (UTC)</th><th role="columnheader" scope="col">Actions</th></tr></thead>
      <tbody role="rowgroup">{data.slice(0, pageSize).map((row) => <tr role="row" key={row.user_id}>
        <td role="cell">{row.email}</td>
        <td role="cell" className="admin-table-status"><Status value={row.status}>{row.status}</Status></td>
        <td role="cell" className="admin-table-date"><time dateTime={row.requested_at}>{row.requested_at.slice(0, 10)}</time></td>
        <td role="cell" className="admin-table-actions"><form action={updateAccess} className="admin-row-actions" aria-label={`Access actions for ${row.email}`}>
          <input type="hidden" name="user_id" value={row.user_id} />
          {Object.entries(accessTransitions[row.status]).map(([state, label]) =>
            <SubmitButton className="button button-outline" key={state} name="status" value={state}>{label}</SubmitButton>
          )}
        </form></td>
      </tr>)}</tbody>
    </table></div> : <EmptyState title="No access requests yet">Requests appear after a user verifies their email.</EmptyState>}
    <Pages section="users" page={page} hasNext={data.length > pageSize} />
  </>;
}

export default async function Dashboard({ params, searchParams }) {
  const { section } = await params;
  if (!Object.hasOwn(sections, section)) notFound();
  const db = await requireAdmin();
  const query = await searchParams;
  const page = typeof query.page === 'string' && /^\d{1,5}$/.test(query.page) ? Math.max(1, Number(query.page)) : 1;
  const start = (page - 1) * pageSize;
  const Tab = { applications: Applications, jobs: Jobs, users: Users }[section];
  const { title, description } = sections[section];
  return <div className="admin-dashboard">
    <aside className="admin-sidebar">
      <p className="admin-kicker">Wonderhow Admin</p>
      <nav aria-label="Dashboard" className="admin-tabs">
        {Object.entries(sections).map(([key, item]) => <Link key={key} prefetch={false}
          href={`/admin/${key}`} aria-current={section === key ? 'page' : undefined}>{item.title}</Link>)}
      </nav>
      <form action={signOut}>
        <SubmitButton className="button button-outline" pendingLabel="Signing out…">Sign out</SubmitButton>
      </form>
    </aside>
    <section className="admin-content" aria-labelledby="admin-section-title">
      <header className="admin-heading admin-section-heading">
        <div><h1 id="admin-section-title">{title}</h1><p>{description}</p></div>
        {section === 'jobs' && query.new !== '1' && <Link className="button button-primary"
          href={page > 1 ? `/admin/jobs?new=1&page=${page}#job-editor` : '/admin/jobs?new=1#job-editor'} prefetch={false}>
          <span aria-hidden="true">+</span> New job
        </Link>}
      </header>
      {typeof query.notice === 'string' && Object.hasOwn(notices, query.notice) &&
        <p role={query.notice === 'saved' ? 'status' : 'alert'}
          className={`admin-notice ${query.notice === 'saved' ? 'admin-notice-success' : 'admin-notice-error'}`}>{notices[query.notice]}</p>}
      <Tab db={db} params={query} page={page} start={start} />
    </section>
  </div>;
}
