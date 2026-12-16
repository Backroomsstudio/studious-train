import { describe, expect, test } from 'vitest';
import { storyboard16x9 } from '../data/storyboard';
import { nextStation, parseHash, prevStation, stationAt, stationsOf } from './stations';
import { buildTimeline } from './timeline';

const tl = buildTimeline(storyboard16x9);
const stations = stationsOf(tl);

describe('stationsOf', () => {
  test('groups consecutive beats of the same page', () => {
    expect(stations).toHaveLength(12);
    expect(stations[0]).toEqual({ numero: 1, pagina: 'chi-sono', inizio: 0, fine: 15 });
    expect(stations[11]).toMatchObject({ numero: 12, pagina: 'contatti', inizio: 84, fine: 90 });
  });

  test('stationAt finds the page playing at t', () => {
    expect(stationAt(stations, 10).numero).toBe(1);
    expect(stationAt(stations, 15).numero).toBe(2);
    expect(stationAt(stations, 999).numero).toBe(12);
  });
});

describe('parseHash', () => {
  test('reads #sN', () => {
    expect(parseHash('#s3', 12)).toBe(3);
  });

  test('clamps out of range pages', () => {
    expect(parseHash('#s0', 12)).toBe(1);
    expect(parseHash('#s99', 12)).toBe(12);
  });

  test('falls back to the first page for anything else', () => {
    expect(parseHash('#sabc', 12)).toBe(1);
    expect(parseHash('', 12)).toBe(1);
    expect(parseHash('#', 12)).toBe(1);
  });
});

describe('next and previous', () => {
  test('stay within 1..n', () => {
    expect(nextStation(12, 12)).toBe(12);
    expect(nextStation(12, 4)).toBe(5);
    expect(prevStation(1)).toBe(1);
    expect(prevStation(4)).toBe(3);
  });
});
