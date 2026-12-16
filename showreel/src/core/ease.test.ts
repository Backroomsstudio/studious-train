import { describe, expect, test } from 'vitest';
import { clamp, easeInOutCubic, easeOutBack, easeOutCubic, lerp, range } from './ease';

describe('ease', () => {
  test('range maps t between a and b to 0..1 and saturates outside', () => {
    expect(range(5, 0, 10)).toBe(0.5);
    expect(range(-1, 0, 10)).toBe(0);
    expect(range(11, 0, 10)).toBe(1);
  });

  test('range with a equal to b jumps from 0 to 1 at b', () => {
    expect(range(0.99, 1, 1)).toBe(0);
    expect(range(1, 1, 1)).toBe(1);
  });

  test('clamp and lerp', () => {
    expect(clamp(5, 0, 1)).toBe(1);
    expect(clamp(-5, 0, 1)).toBe(0);
    expect(lerp(10, 20, 0.25)).toBe(12.5);
  });

  test('easings start at 0 and end at 1', () => {
    for (const fn of [easeOutCubic, easeInOutCubic, easeOutBack]) {
      expect(fn(0)).toBeCloseTo(0);
      expect(fn(1)).toBeCloseTo(1);
    }
    expect(easeInOutCubic(0.5)).toBeCloseTo(0.5);
    expect(easeOutBack(0.6)).toBeGreaterThan(1);
  });
});
