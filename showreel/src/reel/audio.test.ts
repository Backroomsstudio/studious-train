import { describe, expect, it } from 'vitest';
import { codaSuoni, VOLUME_MUSICA, VOLUME_SFX, volumeMusica } from './audio';
import { DURATA_MOMENTO, DURATA_REEL, MOMENTI, SFX } from './reel';

describe('codaSuoni', () => {
  const coda = codaSuoni();

  it('mette ogni effetto della scaletta al suo secondo, in ordine', () => {
    expect(coda).toHaveLength(MOMENTI.reduce((n, m) => n + m.sfx.length, 0));
    expect(coda[0]).toEqual({ id: 'sub', da: 0 });
    coda.forEach((s, i) => {
      expect(s.da).toBeGreaterThanOrEqual(0);
      expect(s.da).toBeLessThan(DURATA_REEL);
      if (i > 0) expect(s.da).toBeGreaterThanOrEqual(coda[i - 1].da);
    });
  });

  it('fa suonare qualcosa in ogni momento di 2 secondi', () => {
    MOMENTI.forEach((_, i) => {
      const da = i * DURATA_MOMENTO;
      expect(coda.some((s) => s.da >= da && s.da < da + DURATA_MOMENTO)).toBe(true);
    });
  });
});

describe('volumeMusica', () => {
  it('entra dal silenzio, resta piena ed esce in dissolvenza', () => {
    expect(volumeMusica(0)).toBe(0);
    expect(volumeMusica(1)).toBe(VOLUME_MUSICA);
    expect(volumeMusica(30)).toBe(VOLUME_MUSICA);
    const coda = volumeMusica(DURATA_REEL - 0.5);
    expect(coda).toBeGreaterThan(0);
    expect(coda).toBeLessThan(VOLUME_MUSICA);
    expect(volumeMusica(DURATA_REEL)).toBe(0);
  });
});

describe('VOLUME_SFX', () => {
  it('ha un volume tra 0 e 1 per ogni effetto', () => {
    SFX.forEach((id) => {
      expect(VOLUME_SFX[id]).toBeGreaterThan(0);
      expect(VOLUME_SFX[id]).toBeLessThanOrEqual(1);
    });
  });
});
