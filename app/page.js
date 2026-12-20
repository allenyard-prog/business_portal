import Image from 'next/image';
import Link from 'next/link';
import ContactForm from './contact-form';
import LandingMotion from './landing-motion';
import SiteFooter from './site-footer';
import SiteHeader from './site-header';

const projects = [
  {
    title: 'Launch a first release',
    description: 'Build the core workflow, test it with early users, and set up a repeatable release process.',
  },
  {
    title: 'Improve a fragile deployment process',
    description: 'Automate manual release steps and make it easier to detect problems and roll back a deployment.',
  },
  {
    title: 'Modernize an existing system',
    description: 'Map the dependencies, identify what to replace first, and plan a migration your team can deliver in stages.',
  },
];

const questions = [
  {
    question: 'Can we start with a small project?',
    answer: 'Yes. We can start by reviewing a specific problem, agreeing on a first milestone, or delivering a small piece of work with a clear outcome.',
  },
  {
    question: 'Can you work with our existing team and tools?',
    answer: 'Yes. We start by learning how your team works and which tools you rely on. Together, we decide where changes would make the most difference.',
  },
  {
    question: 'Can you help us decide what to build first?',
    answer: 'We can help compare the options, identify the biggest unknowns, and choose an initial scope that lets you learn before committing to the full build.',
  },
  {
    question: 'What should I include in my first message?',
    answer: 'Tell us what you want to accomplish, what you already have in place, and any deadlines or constraints you know about.',
  },
];

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <SiteHeader />
      <LandingMotion>
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-glow" aria-hidden="true"></div>
          <div className="container hero-grid">
            <div className="hero-copy">
              <p className="eyebrow" data-hero-enter><span></span> Technical consulting</p>
              <h1 id="hero-title" data-hero-enter>Build what’s <em>next.</em></h1>
              <p className="intro" data-hero-enter>From the first architecture decision to production, Wonderhow helps you design, build, and scale software with confidence.</p>
              <div className="actions" data-hero-enter>
                <a className="button button-primary" href="#contact">Start a conversation <span aria-hidden="true">↗</span></a>
                <a className="text-link" href="#services">Explore services <span aria-hidden="true">→</span></a>
              </div>
            </div>
    
            <div className="hero-art" aria-hidden="true">
              <div className="art-grid"></div>
              <div className="dashboard">
                <div className="window-bar"><span className="window-dots"><i></i><i></i><i></i></span><span>Platform overview</span><span className="window-icon">⌘</span></div>
                <div className="dashboard-body">
                  <div className="dash-kicker">PRODUCTION</div>
                  <div className="dash-heading">System health <span className="live"><i></i> Operational</span></div>
                  <div className="metrics">
                    <div><span>Availability</span><strong>99.99%</strong></div>
                    <div><span>Response time</span><strong>84<span> ms</span></strong></div>
                    <div><span>Deployments</span><strong>24</strong></div>
                  </div>
                  <div className="chart">
                    <div className="chart-reveal"><div className="chart-line"></div></div>
                  </div>
                  <div className="chart-labels"><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span></div>
                </div>
              </div>
              <div className="deploy-card"><span className="deploy-icon">✓</span><div><strong>Deployment complete</strong><span>Production environment</span></div></div>
            </div>
          </div>
        </section>
    
        <section className="section services" id="services" aria-labelledby="services-title">
          <div className="container">
            <p className="eyebrow"><span></span> What we do</p>
            <h2 id="services-title">Expertise where you need it.</h2>
            <div className="service-grid" data-scroll-group>
              <article className="service-card" data-scroll-enter>
                <span className="service-icon icon-code" aria-hidden="true">&lt;/&gt;</span>
                <h3>Software engineering</h3>
                <p>Build new products, modernize existing applications, and untangle the code slowing your team down.</p>
              </article>
              <article className="service-card" data-scroll-enter>
                <span className="service-icon icon-cloud" aria-hidden="true">☁</span>
                <h3>Cloud &amp; infrastructure</h3>
                <p>Design reliable cloud systems and improve how your team deploys, monitors, and operates them.</p>
              </article>
              <article className="service-card" data-scroll-enter>
                <span className="service-icon icon-strategy" aria-hidden="true">✧</span>
                <h3>Technical strategy</h3>
                <p>Make informed architecture decisions, prioritize your roadmap, and plan the work your team can deliver.</p>
              </article>
            </div>
          </div>
        </section>
    
        <section className="section projects" id="projects" aria-labelledby="projects-title">
          <div className="container projects-grid" data-scroll-group>
            <div data-scroll-enter>
              <h2 id="projects-title">Projects we can take on</h2>
              <a className="text-link projects-link" href="#contact">Tell us about your project <span aria-hidden="true">↗</span></a>
            </div>
            <ul className="project-list" role="list">
              {projects.map(({ title, description }) => (
                <li key={title} data-scroll-enter>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="section approach" id="approach" aria-labelledby="approach-title">
          <div className="container approach-grid">
            <div>
              <p className="eyebrow"><span></span> How we work</p>
              <h2 id="approach-title">A partner from the first decision to delivery.</h2>
            </div>
            <ol className="steps" data-scroll-group>
              <li data-scroll-enter><h3>Understand the problem</h3><p>We learn how your systems work, what your team needs, and what success looks like.</p></li>
              <li data-scroll-enter><h3>Agree on a plan</h3><p>We weigh the trade-offs together and agree on priorities, milestones, and how to measure progress.</p></li>
              <li data-scroll-enter><h3>Build alongside your team</h3><p>We deliver in stages and document the decisions your team will need to maintain the work.</p></li>
            </ol>
          </div>
        </section>
    
        <section className="section faq" id="faq" aria-labelledby="faq-title">
          <div className="container faq-grid" data-scroll-group>
            <h2 id="faq-title" data-scroll-enter>Common questions</h2>
            <div className="faq-list" data-scroll-enter>
              {questions.map(({ question, answer }) => (
                <details key={question} name="consulting-faq">
                  <summary>{question}</summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="section contact" id="contact" aria-labelledby="contact-title">
          <div className="container contact-panel" data-scroll-group>
            <div data-scroll-enter>
              <p className="eyebrow"><span></span> Get in touch</p>
              <h2 id="contact-title">What are you building?</h2>
              <p>Tell us what you’re working on and where you could use a hand.</p>
            </div>
            <ContactForm />
          </div>
        </section>

        <section className="section home-careers" aria-labelledby="home-careers-title">
          <div className="container home-careers-panel" data-scroll-group>
            <div className="home-careers-copy" data-scroll-enter>
              <h2 id="home-careers-title">Work with Wonderhow</h2>
              <p>Explore opportunities to help teams build and support software and infrastructure.</p>
              <Link className="button button-primary" href="/careers" prefetch={false}>
                View open roles <span aria-hidden="true">→</span>
              </Link>
            </div>
            <Image className="home-careers-photo" src="/careers/software-engineer.webp" alt=""
              width={1600} height={570} sizes="(max-width: 680px) 140vw, 1050px" />
          </div>
        </section>
      </LandingMotion>
      <SiteFooter />
    </>
  );
}
