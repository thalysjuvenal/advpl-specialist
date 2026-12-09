import { afterEach, expect, it, vi } from 'vitest';
import { isFinePointer, prefersReducedMotion } from './motion';

afterEach(() => vi.unstubAllGlobals());

it('sem window, não há movimento reduzido nem ponteiro fino', () => {
  expect(prefersReducedMotion()).toBe(false);
  expect(isFinePointer()).toBe(false);
});

it('lê as media queries quando há window', () => {
  vi.stubGlobal('window', { matchMedia: (q: string) => ({ matches: q.includes('reduce') }) });
  expect(prefersReducedMotion()).toBe(true);
  expect(isFinePointer()).toBe(false);
});
