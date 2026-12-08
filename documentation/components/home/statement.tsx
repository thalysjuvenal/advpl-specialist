'use client';

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useRef } from 'react';

const PHRASE = 'Nada de método inventado, de campo que não existe no SX3 ou de convenção TOTVS ignorada.';

export function Statement() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(root);
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        root.querySelectorAll('[data-word]'),
        { opacity: 0.35 },
        {
          opacity: 1,
          ease: 'none',
          stagger: 0.1,
          scrollTrigger: { trigger: root, start: 'top 75%', end: 'bottom 55%', scrub: true },
        },
      );
    });
    return () => mm.revert();
  }, []);

  return (
    <section className="home-statement" data-section="statement" ref={ref}>
      <span className="home-statement-tag">Por que existe</span>
      <h2>
        {PHRASE.split(' ').map((w, i) => (
          <span key={i} data-word>
            {w}{' '}
          </span>
        ))}
      </h2>
    </section>
  );
}
