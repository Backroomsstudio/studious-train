import { describe, expect, test } from 'vitest';
import { fitFont, wrapLines } from './textLayout';

/** Misura finta: un'unità per carattere, scalata con la dimensione del font. */
const measureAt = (size: number) => (s: string) => s.length * size;
const unit = measureAt(1);

describe('wrapLines', () => {
  test('wraps on spaces without splitting words', () => {
    expect(wrapLines('Calendario in tempo reale', unit, 12)).toEqual(['Calendario', 'in tempo', 'reale']);
  });

  test('keeps an explicit line break', () => {
    expect(wrapLines('Uno\nDue tre', unit, 50)).toEqual(['Uno', 'Due tre']);
  });

  test('a word wider than the box stays whole on its own line', () => {
    expect(wrapLines('a lunghissima b', unit, 4)).toEqual(['a', 'lunghissima', 'b']);
  });

  test('empty text gives no lines', () => {
    expect(wrapLines('', unit, 10)).toEqual([]);
  });
});

describe('fitFont', () => {
  test('keeps the largest size when the text fits', () => {
    expect(fitFont('Tempo.', measureAt, 20, 2, 2, 1)).toEqual({ size: 2, lines: ['Tempo.'] });
  });

  test('shrinks until the text fits in the allowed lines', () => {
    const r = fitFont('Presentazioni che fanno correre la vendita.', measureAt, 30, 2, 2, 0.5);
    expect(r.lines.length).toBeLessThanOrEqual(2);
    expect(r.size).toBeLessThan(2);
    for (const line of r.lines) expect(line.length * r.size).toBeLessThanOrEqual(30 + 1e-9);
  });

  test('never goes below the minimum size', () => {
    const r = fitFont('parola '.repeat(40), measureAt, 10, 1, 2, 1);
    expect(r.size).toBe(1);
  });
});
