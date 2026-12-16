import { describe, expect, test } from 'vitest';
import { config, withEta } from '../data/presentationConfig';
import { storyboard16x9 } from '../data/storyboard';
import { readiness } from './readiness';

describe('readiness', () => {
  test('a missing age blocks the final render', () => {
    const r = readiness(withEta(config, null), storyboard16x9);
    expect(r.bloccanti.map((i) => i.campo)).toContain('eta');
  });

  test('a set age no longer blocks', () => {
    const r = readiness(withEta(config, 23), storyboard16x9);
    expect(r.bloccanti.map((i) => i.campo)).not.toContain('eta');
  });

  test('lists the assumptions to confirm, including the audio of the real stories', () => {
    const r = readiness(withEta(config, 23), storyboard16x9);
    expect(r.ipotesi.map((i) => i.campo)).toEqual(['costruito-da-luca', 'ruolo-socio', 'audio-storie', 'diritti-musica']);
  });

  test('a confirmed assumption disappears from the list', () => {
    const confermata = {
      ...config,
      ipotesi: config.ipotesi.map((i) => (i.id === 'diritti-musica' ? { ...i, confermata: true } : i)),
    };
    const r = readiness(confermata, storyboard16x9);
    expect(r.ipotesi.map((i) => i.campo)).not.toContain('diritti-musica');
  });
});
