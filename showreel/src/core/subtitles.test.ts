import { describe, expect, test } from 'vitest';
import { config, fill, withEta } from '../data/presentationConfig';
import { storyboard16x9 } from '../data/storyboard';
import { buildTimeline } from './timeline';
import { cueAt, cuesFor, splitCaption, toSrt } from './subtitles';

const LONG =
  'Cataloghi e presentazioni interattive per il tablet del commerciale, con configuratori e preventivi che partono dai vostri dati.';

describe('splitCaption', () => {
  test('no line is longer than the limit', () => {
    for (const line of splitCaption(LONG, 42)) expect(line.length).toBeLessThanOrEqual(42);
  });

  test('never splits a word and keeps every word in order', () => {
    expect(splitCaption(LONG, 42).join(' ')).toBe(LONG);
  });

  test('breaks after the end of a sentence', () => {
    const lines = splitCaption('Il risultato è semplice. Vi fate guardare e perdete meno tempo.', 42);
    expect(lines[0]).toBe('Il risultato è semplice.');
  });

  test('balances the lines of a sentence instead of leaving a short tail', () => {
    const lines = splitCaption('Sono Luca Cappellari, ho 23 anni, vivo a Vicenza.', 42);
    expect(lines).toHaveLength(2);
    for (const line of lines) expect(line.length).toBeGreaterThanOrEqual(15);
  });

  test('keeps a single word longer than the limit on its own line', () => {
    expect(splitCaption('a supercalifragilistichespiralidoso b', 10)).toEqual(['a', 'supercalifragilistichespiralidoso', 'b']);
  });
});

describe('cuesFor', () => {
  const tl = buildTimeline(storyboard16x9);
  const c = withEta(config, 23);
  const cues = cuesFor(tl, (s) => fill(s, c));

  test('every beat has cues that stay inside it, without overlaps', () => {
    for (const b of tl.beats) {
      const own = cues.filter((q) => q.inizio >= b.inizio && q.inizio < b.fine);
      expect(own.length, b.id).toBeGreaterThan(0);
      expect(own[own.length - 1].fine).toBeLessThanOrEqual(b.fine);
    }
    for (let i = 1; i < cues.length; i++) expect(cues[i].inizio).toBeGreaterThanOrEqual(cues[i - 1].fine);
  });

  test('cue text comes from the filled voice line', () => {
    expect(cues[0].testo).toContain('Luca Cappellari');
    expect(cues.map((q) => q.testo).join(' ')).toContain('23 anni');
  });
});

describe('cueAt', () => {
  const cues = [
    { inizio: 0, fine: 1, testo: 'a' },
    { inizio: 2, fine: 3, testo: 'b' },
  ];

  test('finds the cue on screen at t', () => {
    expect(cueAt(cues, 0.5)?.testo).toBe('a');
    expect(cueAt(cues, 2)?.testo).toBe('b');
  });

  test('returns null in the gaps and outside', () => {
    expect(cueAt(cues, 1.5)).toBeNull();
    expect(cueAt(cues, 5)).toBeNull();
  });
});

describe('toSrt', () => {
  test('formats numbered cues with millisecond timestamps', () => {
    expect(toSrt([{ inizio: 1.5, fine: 3.25, testo: 'Ciao.' }, { inizio: 61, fine: 62.0004, testo: 'Due.' }])).toBe(
      '1\n00:00:01,500 --> 00:00:03,250\nCiao.\n\n2\n00:01:01,000 --> 00:01:02,000\nDue.\n',
    );
  });
});
