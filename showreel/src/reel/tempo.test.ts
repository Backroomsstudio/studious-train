import { describe, expect, it } from 'vitest';
import { colpo, inizioSezione, momentoA, sezioneA } from './tempo';

describe('tempo del reel', () => {
  it('trova il momento, anche ai confini', () => {
    expect(momentoA(0)).toEqual({ indice: 0, lt: 0, p: 0 });
    expect(momentoA(1.999).indice).toBe(0);
    expect(momentoA(2)).toEqual({ indice: 1, lt: 0, p: 0 });
    expect(momentoA(60)).toEqual({ indice: 29, lt: 2, p: 1 });
    expect(momentoA(75).indice).toBe(29);
    expect(momentoA(-1)).toEqual({ indice: 0, lt: 0, p: 0 });
    expect(momentoA(Number.NaN).indice).toBe(0);
  });

  it('regge gli errori di arrotondamento dei fotogrammi', () => {
    expect(momentoA(2 - 1e-12).indice).toBe(1);
    expect(momentoA(60 / 30).indice).toBe(1);
    expect(momentoA(0.1 + 0.2 + 1.7).indice).toBe(1);
  });

  it('dà inizio e tempo locale delle sezioni', () => {
    expect(inizioSezione('apertura')).toBe(0);
    expect(inizioSezione('sito')).toBe(6);
    expect(inizioSezione('chiusura')).toBe(56);
    expect(sezioneA(7)).toEqual({ id: 'sito', lt: 1, momento: 0 });
    expect(sezioneA(9)).toEqual({ id: 'sito', lt: 3, momento: 1 });
    expect(sezioneA(59.5).id).toBe('chiusura');
  });

  it('il colpo vale 1 a ogni taglio e si spegne in fretta', () => {
    expect(colpo(2)).toBeCloseTo(1);
    expect(colpo(2.5)).toBeLessThan(0.2);
    expect(colpo(3.9)).toBeLessThan(0.01);
  });
});
