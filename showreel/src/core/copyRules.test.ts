import { describe, expect, test } from 'vitest';
import { config } from '../data/presentationConfig';
import { storyboard16x9, storyboard9x16 } from '../data/storyboard';
import { clientFacingTexts, copyViolations } from './copyRules';

describe('copyViolations', () => {
  test('flags long dashes', () => {
    expect(copyViolations('Veloce — chiaro')).not.toEqual([]);
  });

  test('flags the "non X ma Y" construction', () => {
    expect(copyViolations('Non è un sito ma uno strumento.')).not.toEqual([]);
  });

  test('flags colons only in titles', () => {
    expect(copyViolations('Titolo: sotto', { titolo: true })).not.toEqual([]);
    expect(copyViolations('Voce: va bene')).toEqual([]);
  });

  test('flags tool names', () => {
    expect(copyViolations('Fatto con Remotion.')).not.toEqual([]);
    expect(copyViolations('Generato con AI.')).not.toEqual([]);
    expect(copyViolations('Pagato con Stripe.')).not.toEqual([]);
  });

  test('does not confuse the Italian preposition "ai" with AI', () => {
    expect(copyViolations('Strumenti utili ai commerciali.')).toEqual([]);
  });

  test('accepts clean copy', () => {
    expect(copyViolations('Siti web 3D e interattivi.', { titolo: true })).toEqual([]);
  });
});

describe('real copy', () => {
  test('every client facing text passes the writing rules', () => {
    const testi = clientFacingTexts(config, [...storyboard16x9, ...storyboard9x16]);
    expect(testi.length).toBeGreaterThan(40);
    const problemi = testi.flatMap((t) => copyViolations(t.testo, { titolo: t.titolo }).map((v) => `${t.dove}: ${v}`));
    expect(problemi).toEqual([]);
  });
});
