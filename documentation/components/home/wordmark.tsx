'use client';

import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '@/lib/motion';

// Nome gigante do topo. O servidor entrega o texto final; as letras só sobem no cliente.
export function Wordmark() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    gsap.registerPlugin(SplitText);

    let split: SplitText | undefined;
    const ctx = gsap.context(() => {
      split = SplitText.create(el, { type: 'chars', aria: 'auto' });
      gsap.from(split.chars, {
        yPercent: 110,
        opacity: 0,
        duration: 0.9,
        ease: 'power3.out',
        stagger: 0.045,
      });
    }, el);

    return () => {
      ctx.revert();
      split?.revert();
    };
  }, []);

  return (
    <div ref={ref} className="home-wordmark" aria-label="advpl-specialist" role="img">
      advpl<span className="home-wordmark-dash">-</span>specialist
    </div>
  );
}
