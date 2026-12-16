import { describe, expect, test } from 'vitest';
import { buildTimeline, validateTimeline } from '../core/timeline';
import { config, fill, withEta } from './presentationConfig';
import { PAGINE, storyboard16x9, storyboard9x16 } from './storyboard';

const MAX_PAROLE_AL_SECONDO = 2.5;
const parole = (s: string) => s.split(/\s+/).filter(Boolean).length;

describe('storyboard 16:9', () => {
  const tl = buildTimeline(storyboard16x9);

  test('has 14 beats lasting exactly 90 seconds', () => {
    expect(tl.beats).toHaveLength(14);
    expect(validateTimeline(tl, 90)).toEqual([]);
  });

  test('beat starts follow the approved script', () => {
    expect(tl.beats.map((b) => b.inizio)).toEqual([0, 4, 9, 15, 20, 27, 33, 40, 47.5, 55, 62.5, 70, 77, 84]);
  });

  test('covers the 12 pages in order', () => {
    const pagine = [...new Set(tl.beats.map((b) => b.pagina))];
    expect(pagine).toEqual([...PAGINE]);
    expect(pagine).toHaveLength(12);
  });

  test('every voice line is speakable at a calm pace', () => {
    const conEta = withEta(config, 23);
    for (const b of tl.beats) {
      const rate = parole(fill(b.voce, conEta)) / b.durata;
      expect(rate, b.id).toBeLessThanOrEqual(MAX_PAROLE_AL_SECONDO);
    }
  });
});

describe('storyboard 9:16', () => {
  test('lasts 40 seconds and uses only known pages', () => {
    const tl = buildTimeline(storyboard9x16);
    expect(validateTimeline(tl, 40)).toEqual([]);
    for (const b of tl.beats) expect(PAGINE).toContain(b.pagina);
  });
});

describe('fill', () => {
  test('shows a visible placeholder while the age is missing', () => {
    expect(fill('ho {eta} anni', withEta(config, null))).toBe('ho [ETÀ] anni');
  });

  test('uses the real value once set', () => {
    expect(fill('ho {eta} anni', withEta(config, 23))).toBe('ho 23 anni');
  });

  test('fills the review count from the config', () => {
    expect(fill('{recensioni} recensioni', config)).toBe(`${config.studio.recensioni.numero} recensioni`);
  });
});
