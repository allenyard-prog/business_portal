import SiteFooter from '../site-footer';
import SiteHeader from '../site-header';
import './careers.css';

export default function CareersLayout({ children }) {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <SiteHeader />
      {children}
      <SiteFooter />
    </>
  );
}
