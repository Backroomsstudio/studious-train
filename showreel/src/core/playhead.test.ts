import { describe, expect, test } from 'vitest';
import { storyboard16x9 } from '../data/storyboard';
import { avanti, completa, FERMO, inPausa, indietro, parti, tick, vaiA } from './playhead';
import { stationAt, stationsOf } from './stations';
import { buildTimeline } from './timeline';

const stations = stationsOf(buildTimeline(storyboard16x9));
const ultima = stations.length;

describe('playhead', () => {
  test('starts a page at its first second', () => {
    expect(parti(stations, 5)).toEqual({ stazione: 5, t: stations[4].inizio });
  });

  test('plays forward and holds just before the end of the page', () => {
    const p = tick(parti(stations, 2), 1.5, stations);
    expect(p.t).toBeCloseTo(stations[1].inizio + 1.5, 6);
    const fermo = tick(p, 60, stations);
    expect(fermo.t).toBeCloseTo(stations[1].fine - FERMO, 6);
    expect(inPausa(fermo, stations)).toBe(true);
    expect(stationAt(stations, fermo.t).numero).toBe(2);
  });

  test('ignores negative or missing time steps', () => {
    const p = parti(stations, 3);
    expect(tick(p, -4, stations)).toEqual(p);
    expect(tick(p, Number.NaN, stations)).toEqual(p);
  });

  test('forward starts the next page from its beginning', () => {
    expect(avanti(tick(parti(stations, 1), 3, stations), stations)).toEqual(parti(stations, 2));
  });

  test('forward on the last page shows it complete and stays there', () => {
    const fine = avanti(parti(stations, ultima), stations);
    expect(fine).toEqual(completa(stations, ultima));
    expect(avanti(fine, stations)).toEqual(fine);
  });

  test('back jumps to the previous page already complete', () => {
    expect(indietro(parti(stations, 4), stations)).toEqual(completa(stations, 3));
  });

  test('back on the first page shows it complete', () => {
    expect(indietro(parti(stations, 1), stations)).toEqual(completa(stations, 1));
  });

  test('goto clamps out-of-range pages to 1..last', () => {
    expect(vaiA(stations, 0)).toEqual(parti(stations, 1));
    expect(vaiA(stations, 99)).toEqual(parti(stations, ultima));
    expect(vaiA(stations, Number.NaN)).toEqual(parti(stations, 1));
  });
});
