import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ApplicationForm from '../application-form';
import { getPublishedJobs } from '../job-store';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const [job] = await getPublishedJobs(slug);
  if (!job) notFound();
  return {
    title: `${job.title} — Wonderhow Careers`,
    description: job.summary,
    ...(job.sample && { robots: { index: false, follow: false } }),
  };
}

export default async function JobPage({ params }) {
  const { slug } = await params;
  const [job] = await getPublishedJobs(slug);
  if (!job) notFound();

  return (
    <main id="main" className="careers">
      <div className="container job-detail">
        <Link className="text-link job-back" href="/careers"><span aria-hidden="true">←</span> All roles</Link>
        <Image className="job-banner" src={job.banner} alt={job.bannerAlt} width={1600} height={570} sizes="(max-width: 1120px) 100vw, 1120px" unoptimized={!job.banner.startsWith('/')} preload />
        <div className="job-heading">
          <div>
            <p className="job-meta">{job.team} · {job.location} · {job.engagement}</p>
            <h1 className="careers-title">{job.title}</h1>
          </div>
          <a className="button button-primary" href="#apply">{job.sample ? 'Try the application' : 'Apply for this job'} <span aria-hidden="true">↓</span></a>
        </div>
        {job.sample && <p className="job-sample-notice">This sample role is for previewing the careers page. Use fictional information if you try the application.</p>}
        <div className="job-columns">
          <article className="job-description" aria-labelledby="job-about">
            <h2 id="job-about">About the role</h2>
            <p>{job.summary}</p>
            <h2>What you’ll do</h2>
            <ul>{job.responsibilities.map((item) => <li key={item}>{item}</li>)}</ul>
            <h2>What you’ll bring</h2>
            <ul>{job.qualifications.map((item) => <li key={item}>{item}</li>)}</ul>
          </article>
          <section className="application-panel" id="apply" aria-labelledby="application-title">
            <h2 id="application-title">Apply for this job</h2>
            <ApplicationForm jobSlug={job.slug} />
          </section>
        </div>
      </div>
    </main>
  );
}
