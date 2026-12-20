'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export default function LandingMotion({ children }) {
  const scope = useRef(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const main = scope.current;
    const motion = gsap.matchMedia(main);

    motion.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.timeline({ defaults: { duration: 0.65, ease: 'power2.out', clearProps: 'transform,opacity' } })
        .from('[data-hero-enter]', { y: 16, opacity: 0.6, stagger: 0.09 })
        .from('.dashboard', { y: 24, opacity: 0.55, duration: 0.85 }, 0.12)
        .from('.metrics > div', { y: 8, opacity: 0.5, stagger: 0.08 }, 0.38)
        .from('.chart-reveal', { clipPath: 'inset(0 100% 0 0)', duration: 0.95, clearProps: 'clipPath' }, 0.42)
        .from('.deploy-card', { y: 12, opacity: 0.55 }, 0.76);

      gsap.utils.toArray('[data-scroll-group]', main).forEach((group) => {
        gsap.from(group.querySelectorAll('[data-scroll-enter]'), {
          duration: 0.55,
          y: 18,
          opacity: 0.55,
          stagger: 0.09,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          immediateRender: false,
          scrollTrigger: { trigger: group, start: 'top 85%', once: true },
        });
      });

      const refreshOnToggle = () => ScrollTrigger.refresh();
      main.addEventListener('toggle', refreshOnToggle, true);
      return () => main.removeEventListener('toggle', refreshOnToggle, true);
    });

    return () => motion.revert();
  }, []);

  return <main id="main" ref={scope}>{children}</main>;
}
