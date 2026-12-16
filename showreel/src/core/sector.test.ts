import { describe, expect, test } from 'vitest';
import { config } from '../data/presentationConfig';
import { examplesFor, productFor, resolveSector } from './sector';

describe('resolveSector', () => {
  test('keeps known sectors', () => {
    expect(resolveSector('oreficeria')).toBe('oreficeria');
    expect(resolveSector('meccanica')).toBe('meccanica');
    expect(resolveSector('ospitalita')).toBe('ospitalita');
  });

  test('falls back to misto for unknown or missing values', () => {
    expect(resolveSector('foo')).toBe('misto');
    expect(resolveSector('')).toBe('misto');
    expect(resolveSector(null)).toBe('misto');
    expect(resolveSector(undefined)).toBe('misto');
    expect(resolveSector('OREFICERIA')).toBe('oreficeria');
  });
});

describe('examplesFor', () => {
  test('misto borrows each service example from its mapped sector', () => {
    expect(examplesFor('misto', 'sito')).toBe(config.settori.meccanica.esempi.sito);
    expect(examplesFor('misto', 'storie')).toBe(config.settori.ospitalita.esempi.storie);
    expect(examplesFor('misto', 'presentazioni')).toBe(config.settori.oreficeria.esempi.presentazioni);
    expect(examplesFor('misto', 'misura')).toBe(config.settori.ospitalita.esempi.misura);
  });

  test('a single sector uses its own examples', () => {
    expect(examplesFor('oreficeria', 'sito')).toBe('Il gioiello in 3D, con la luce che ci gira intorno.');
  });
});

describe('productFor', () => {
  test('picks the product of the sector that provides the example', () => {
    expect(productFor('misto', 'sito')).toBe('ingranaggio');
    expect(productFor('oreficeria', 'storie')).toBe('anello');
    expect(productFor('ospitalita', 'sito')).toBe('tazza');
  });
});
