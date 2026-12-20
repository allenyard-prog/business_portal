import Image from 'next/image';
import Link from 'next/link';
import { getPublishedJobs } from './job-store';

export const metadata = {
  title: 'Careers — Wonderhow',
  description: 'Explore roles on the Wonderhow team.',
};

export default async function CareersPage() {
  const jobs = await getPublishedJobs();
  return (
    <main id="main" className="careers">
      <div className="container careers-index">
        <p className="eyebrow"><span /> Careers</p>
        <h1 className="careers-title">Work with Wonderhow</h1>
        <p className="careers-lead">Help teams solve software and infrastructure problems that matter to their work.</p>
        <h2 id="careers-roles" className="careers-list-heading">Roles</h2>
        {jobs.length ? (
          <ul className="job-list" role="list" aria-labelledby="careers-roles">
            {jobs.map((job) => (
              <li key={job.slug}>
                <Link className="job-card" href={`/careers/${job.slug}`} aria-labelledby={`job-title-${job.slug}`}>
                  <Image className="job-card-image" src={job.banner} alt={job.bannerAlt} width={1600} height={570}
                    sizes="(max-width: 680px) 110vw, (max-width: 1200px) 42vw, 480px" unoptimized={!job.banner.startsWith('/')} />
                  <div className="job-card-copy">
                    <p className="job-meta">{job.team} · {job.location} · {job.engagement}</p>
                    <h3 id={`job-title-${job.slug}`}>{job.title}</h3>
                    <p className="job-card-summary">{job.summary}</p>
                    {job.sample && <p className="sample-note">Sample listing</p>}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        ) : <p>There are no roles listed right now.</p>}
      </div>
    </main>
  );
}
