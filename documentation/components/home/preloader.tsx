'use client';

import { gsap } from 'gsap';
import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '@/lib/motion';

const SEEN_KEY = 'advpl-home-intro-seen';

export function Preloader() {
  const [active, setActive] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  // Decide no cliente: só na primeira visita da sessão e nunca com movimento reduzido.
  useEffect(() => {
    if (prefersReducedMotion()) return;
    try {
      if (window.sessionStorage.getItem(SEEN_KEY)) return;
      window.sessionStorage.setItem(SEEN_KEY, '1');
    } catch {
      return;
    }
    setActive(true);
  }, []);

  useEffect(() => {
    if (!active || !rootRef.current) return;
    const root = rootRef.current;
    const ctx = gsap.context(() => {
      gsap
        .timeline({ onComplete: () => setActive(false) })
        .fromTo('[data-preloader-bar]', { scaleX: 0 }, { scaleX: 1, duration: 0.55, ease: 'power2.inOut' })
        .to(root, { opacity: 0, duration: 0.3, ease: 'power1.out' });
    }, root);
    return () => ctx.revert();
  }, [active]);

  if (!active) return null;
  return (
    <div ref={rootRef} data-preloader aria-hidden="true" className="home-preloader">
      <span className="home-preloader-mark">&gt;_</span>
      <span className="home-preloader-track">
        <span data-preloader-bar className="home-preloader-bar" />
      </span>
    </div>
  );
}
