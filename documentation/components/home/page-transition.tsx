'use client';

import { gsap } from 'gsap';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '@/lib/motion';

const BASE_PATH = '/advpl-specialist';
const DOCS = `${BASE_PATH}/docs`;

export function PageTransition() {
  const router = useRouter();
  const [leaving, setLeaving] = useState<string | null>(null);
  const curtainRef = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const fallback = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const root = document.querySelector('.home-root');
    if (!root) return;
    const onClick = (e: Event) => {
      const ev = e as MouseEvent;
      if (ev.defaultPrevented || ev.button !== 0 || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey) return;
      if (prefersReducedMotion()) return;
      const a = ev.target instanceof Element ? ev.target.closest('a[href]') : null;
      const href = a?.getAttribute('href') ?? '';
      const isDocs = href === DOCS || href.startsWith(`${DOCS}/`) || href.startsWith(`${DOCS}?`) || href.startsWith(`${DOCS}#`);
      if (!a || !isDocs || a.hasAttribute('download') || (a.getAttribute('target') && a.getAttribute('target') !== '_self')) return;
      ev.preventDefault();
      if (busy.current) return;
      busy.current = true;
      // Reserva: se o push falhar ou demorar, navega de forma dura em vez de travar a home.
      fallback.current = setTimeout(() => window.location.assign(href), 3000);
      setLeaving(href.slice(BASE_PATH.length));
    };
    root.addEventListener('click', onClick);
    return () => {
      root.removeEventListener('click', onClick);
      if (fallback.current) clearTimeout(fallback.current);
    };
  }, []);

  useEffect(() => {
    if (!leaving || !curtainRef.current) return;
    const el = curtainRef.current;
    const ctx = gsap.context(() => {
      gsap.fromTo(el, { yPercent: 100 }, { yPercent: 0, duration: 0.45, ease: 'power3.inOut', onComplete: () => router.push(leaving) });
    }, el);
    return () => ctx.revert();
  }, [leaving, router]);

  if (!leaving) return null;
  return <div ref={curtainRef} data-transition aria-hidden="true" className="home-transition" style={{ transform: 'translateY(100%)' }} />;
}
