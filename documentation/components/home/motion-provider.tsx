'use client';

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { prefersReducedMotion } from '@/lib/motion';
import { CustomCursor } from './custom-cursor';
import { PageTransition } from './page-transition';
import { Preloader } from './preloader';

interface MotionState {
  reduced: boolean;
}

const MotionContext = createContext<MotionState>({ reduced: false });

export function useMotion(): MotionState {
  return useContext(MotionContext);
}

export function MotionProvider({ children }: { children: ReactNode }) {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(prefersReducedMotion());
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger, SplitText);
    if (reduced) return;

    const lenis = new Lenis();
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [reduced]);

  return (
    <MotionContext.Provider value={{ reduced }}>
      {children}
      <Preloader />
      <CustomCursor />
      <PageTransition />
    </MotionContext.Provider>
  );
}
