import { describe, expect, it } from 'vitest';
import { SFX } from '../reel/reel';
import { genera, SR, wav } from './synth';

const picco = (x: Float32Array): number => x.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
const rms = (x: Float32Array): number => Math.sqrt(x.reduce((s, v) => s + v * v, 0) / x.length);

describe('wav', () => {
  it('scrive un PCM 16 bit leggibile', () => {
    const dati = wav([new Float32Array([0, 0.5, -0.5, 1])], 48000);
    const v = new DataView(dati.buffer);
    const s = (o: number) => String.fromCharCode(...dati.slice(o, o + 4));
    expect(s(0)).toBe('RIFF');
    expect(v.getUint32(4, true)).toBe(36 + 8);
    expect(s(8)).toBe('WAVE');
    expect(s(12)).toBe('fmt ');
    expect(v.getUint16(20, true)).toBe(1);
    expect(v.getUint16(22, true)).toBe(1);
    expect(v.getUint32(24, true)).toBe(48000);
    expect(v.getUint32(28, true)).toBe(96000);
    expect(v.getUint16(32, true)).toBe(2);
    expect(v.getUint16(34, true)).toBe(16);
    expect(s(36)).toBe('data');
    expect(v.getUint32(40, true)).toBe(8);
    expect(v.getInt16(46, true)).toBe(16384);
    expect(v.getInt16(50, true)).toBe(32767);
    expect(dati.length).toBe(52);
  });

  it('interlaccia i canali e taglia i valori fuori scala', () => {
    const dati = wav([new Float32Array([2, 0]), new Float32Array([-2, 0])], 44100);
    const v = new DataView(dati.buffer);
    expect(v.getUint16(22, true)).toBe(2);
    expect(v.getInt16(44, true)).toBe(32767);
    expect(v.getInt16(46, true)).toBe(-32768);
  });
});

describe('effetti sonori', () => {
  for (const id of SFX) {
    it(`${id}: si sente, non satura e non schiocca agli estremi`, () => {
      const x = genera(id);
      expect(x.length).toBeGreaterThan(SR * 0.03);
      expect(x.length).toBeLessThan(SR * 2);
      expect(picco(x)).toBeGreaterThan(0.5);
      expect(picco(x)).toBeLessThanOrEqual(1);
      expect(rms(x)).toBeGreaterThan(0.01);
      for (let i = 0; i < 32; i++) {
        expect(Math.abs(x[i])).toBeLessThan(0.05);
        expect(Math.abs(x[x.length - 1 - i])).toBeLessThan(0.05);
      }
    });
  }

  it('stesso seme, stesso suono; seme diverso, suono diverso', () => {
    expect(genera('whoosh', 7)).toEqual(genera('whoosh', 7));
    expect(genera('whoosh', 7)).not.toEqual(genera('whoosh', 8));
  });
});
