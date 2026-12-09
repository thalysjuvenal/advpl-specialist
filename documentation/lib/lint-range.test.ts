import { describe, expect, it } from 'vitest';
import { lintRange } from './lint-range';

describe('lintRange', () => {
  it('monta a faixa com 3 dígitos', () => {
    expect(lintRange(22)).toBe('ADV001–ADV022');
    expect(lintRange(9)).toBe('ADV001–ADV009');
    expect(lintRange(105)).toBe('ADV001–ADV105');
  });
  it('recusa zero, negativo e fração', () => {
    for (const n of [0, -1, 2.5]) expect(() => lintRange(n)).toThrow();
  });
});
