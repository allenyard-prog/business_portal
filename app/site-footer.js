import Brand from './brand';

const links = [
  { href: '/#services', label: 'Services' },
  { href: '/#approach', label: 'Our approach' },
  { href: '/#faq', label: 'FAQ' },
  { href: '/careers', label: 'Careers' },
  { href: '/#contact', label: 'Contact' },
];

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-bar">
          <Brand />
          <nav className="footer-links" aria-label="Footer navigation">
            {links.map(({ href, label }) => <a key={href} href={href}>{label}</a>)}
          </nav>
        </div>
        <div className="footer-meta">
          <small>© Wonderhow</small>
          <a className="footer-top" href="#top">Back to top <span aria-hidden="true">↑</span></a>
        </div>
      </div>
    </footer>
  );
}
