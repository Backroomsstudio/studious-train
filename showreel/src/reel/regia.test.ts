import { describe, expect, it } from 'vitest';
import { DURATA_MOMENTO, MOMENTI } from './reel';
import { BASE_Z, inquadratura, MOSSE } from './regia';

const inizio = (i: number) => i * DURATA_MOMENTO;

describe('inquadratura', () => {
  it('ha una mossa di camera per ogni momento', () => {
    expect(MOSSE).toHaveLength(MOMENTI.length);
  });

  it('a fine momento la camera è assestata vicino alla posizione base', () => {
    MOSSE.forEach((_, i) => {
      const c = inquadratura(inizio(i) + 1.95);
      expect(Math.abs(c.x)).toBeLessThan(0.08);
      expect(Math.abs(c.y)).toBeLessThan(0.08);
      expect(Math.abs(c.roll)).toBeLessThan(0.01);
      expect(c.z).toBeGreaterThan(BASE_Z - 0.6);
      expect(c.z).toBeLessThanOrEqual(BASE_Z + 0.05);
    });
  });

  it('al taglio ogni mossa sposta la camera nel suo modo', () => {
    MOSSE.forEach((mossa, i) => {
      const c = inquadratura(inizio(i));
      if (mossa === 'spinta') expect(c.z).toBeGreaterThan(BASE_Z + 1);
      if (mossa === 'arretra') expect(c.z).toBeLessThan(BASE_Z - 1.5);
      if (mossa === 'frusta') expect(Math.abs(c.x)).toBeGreaterThan(1.5);
      if (mossa === 'caduta') expect(c.y).toBeGreaterThan(1.5);
      if (mossa === 'giro') expect(Math.abs(c.roll)).toBeGreaterThan(0.25);
    });
  });

  it('dà numeri finiti anche fuori dal reel', () => {
    for (const t of [Number.NaN, -3, 0, 60, 99]) {
      const c = inquadratura(t);
      expect([c.x, c.y, c.z, c.roll].every(Number.isFinite)).toBe(true);
    }
  });
});
