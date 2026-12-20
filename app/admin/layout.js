import Brand from '../brand';
import './admin.css';

export const metadata = {
  title: 'Wonderhow Admin',
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }) {
  return <div className="admin-shell">
    <a className="skip-link" href="#admin-main">Skip to content</a>
    <header className="admin-header">
      <div className="admin-header-inner">
        <Brand />
        <a className="admin-site-link" href="/">Back to website <span aria-hidden="true">↗</span></a>
      </div>
    </header>
    <main className="admin-main" id="admin-main">{children}</main>
  </div>;
}
