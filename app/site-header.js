'use client';

import { useEffect, useRef, useState } from 'react';
import Brand from './brand';

export default function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuToggle = useRef(null);

  useEffect(() => {
    const mobileViewport = window.matchMedia('(max-width: 760px)');
    const closeMenu = () => setMenuOpen(false);
    mobileViewport.addEventListener('change', closeMenu);
    return () => mobileViewport.removeEventListener('change', closeMenu);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    function handleEscape(event) {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        menuToggle.current?.focus();
      }
    }

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [menuOpen]);

  return (
    <header className="site-header" id="top">
      <nav className="container navigation" aria-label="Main navigation">
        <Brand />
        <button
          className="menu-toggle"
          type="button"
          ref={menuToggle}
          aria-expanded={menuOpen}
          aria-controls="site-menu"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          Menu
        </button>
        <div className="site-menu" id="site-menu">
          <a href="/#services" onClick={() => setMenuOpen(false)}>Services</a>
          <a href="/#approach" onClick={() => setMenuOpen(false)}>Our approach</a>
          <a href="/#faq" onClick={() => setMenuOpen(false)}>FAQ</a>
          <a href="/careers" onClick={() => setMenuOpen(false)}>Careers</a>
          <a className="button button-outline" href="/#contact" onClick={() => setMenuOpen(false)}>
            Get in touch <span aria-hidden="true">↗</span>
          </a>
        </div>
      </nav>
    </header>
  );
}
