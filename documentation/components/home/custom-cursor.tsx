'use client';

import { gsap } from 'gsap';
import { useEffect, useRef, useState } from 'react';
import { isFinePointer, prefersReducedMotion } from '@/lib/motion';

const BASE = 14;
const BIG = 44;
const INTERACTIVE = 'a, button';
const NATIVE = 'input, textarea, [contenteditable]';

export function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion() || !isFinePointer()) return;
    setEnabled(true);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!enabled || !el) return;
    const root = el.closest('.home-root') ?? document.querySelector('.home-root');
    if (!root) return;
    root.classList.add('has-cursor');

    const ctx = gsap.context(() => {
      gsap.set(el, { xPercent: -50, yPercent: -50, opacity: 0, width: BASE, height: BASE });
      const xTo = gsap.quickTo(el, 'x', { duration: 0.25, ease: 'power3.out' });
      const yTo = gsap.quickTo(el, 'y', { duration: 0.25, ease: 'power3.out' });

      let shown = false;
      const onMove = (e: MouseEvent) => {
        xTo(e.clientX);
        yTo(e.clientY);
        if (!shown) {
          shown = true;
          onOver(e);
        }
      };
      const onOver = (e: MouseEvent) => {
        const t = e.target instanceof Element ? e.target : null;
        const native = !!t?.closest(NATIVE);
        const big = !native && !!t?.closest(INTERACTIVE);
        gsap.to(el, { width: big ? BIG : BASE, height: big ? BIG : BASE, opacity: native ? 0 : 1, duration: 0.2, overwrite: 'auto' });
      };
      const onLeave = () => {
        shown = false;
        gsap.to(el, { opacity: 0, duration: 0.2, overwrite: 'auto' });
      };

      root.addEventListener('mousemove', onMove as EventListener);
      root.addEventListener('mouseover', onOver as EventListener);
      root.addEventListener('mouseleave', onLeave);
      return () => {
        root.removeEventListener('mousemove', onMove as EventListener);
        root.removeEventListener('mouseover', onOver as EventListener);
        root.removeEventListener('mouseleave', onLeave);
      };
    }, el);

    return () => {
      ctx.revert();
      root.classList.remove('has-cursor');
    };
  }, [enabled]);

  if (!enabled) return null;
  return <div ref={ref} data-cursor aria-hidden="true" className="home-cursor" />;
}
