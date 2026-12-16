import { describe, expect, test } from 'vitest';
import type { BeatSpec } from './types';
import { beatAt, buildTimeline, localTime, progress, validateTimeline } from './timeline';

const shot = { da: [0, 0, 10], a: [0, 0, 9], guarda: [0, 0, 0], larghezza: 10 } as const;
const spec = (id: string, durata: number, pagina = id): BeatSpec => ({ id, pagina, durata, voce: '', shot });

const tl = buildTimeline([spec('a', 4), spec('b', 5), spec('c', 6)]);

describe('buildTimeline', () => {
  test('starts are cumulative sums of durations', () => {
    expect(tl.beats.map((b) => b.inizio)).toEqual([0, 4, 9]);
    expect(tl.beats.map((b) => b.fine)).toEqual([4, 9, 15]);
    expect(tl.beats.map((b) => b.indice)).toEqual([0, 1, 2]);
    expect(tl.durata).toBe(15);
  });
});

describe('beatAt', () => {
  test('returns the beat whose interval contains t, start inclusive', () => {
    expect(beatAt(tl, 0).id).toBe('a');
    expect(beatAt(tl, 3.99).id).toBe('a');
    expect(beatAt(tl, 4).id).toBe('b');
    expect(beatAt(tl, 14.9).id).toBe('c');
  });

  test('saturates outside the timeline', () => {
    expect(beatAt(tl, -1).id).toBe('a');
    expect(beatAt(tl, 15).id).toBe('c');
    expect(beatAt(tl, 99).id).toBe('c');
  });
});

describe('localTime and progress', () => {
  test('local time is seconds since the beat start', () => {
    expect(localTime(tl.beats[1], 6)).toBe(2);
  });

  test('progress is 0..1 within the beat and saturates', () => {
    expect(progress(tl.beats[1], 6.5)).toBe(0.5);
    expect(progress(tl.beats[1], 0)).toBe(0);
    expect(progress(tl.beats[1], 20)).toBe(1);
  });
});

describe('validateTimeline', () => {
  test('a valid timeline has no errors', () => {
    expect(validateTimeline(tl, 15)).toEqual([]);
  });

  test('reports duplicate ids, non positive durations and wrong total', () => {
    const bad = buildTimeline([spec('a', 4), spec('a', 0)]);
    const errors = validateTimeline(bad, 15);
    expect(errors).toContain('id doppio: a');
    expect(errors).toContain('durata non positiva: a (0)');
    expect(errors).toContain('durata totale 4 s invece di 15 s');
  });
});
