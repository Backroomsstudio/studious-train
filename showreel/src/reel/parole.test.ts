import { describe, expect, it } from 'vitest';
import { DURATA_MOMENTO, MOMENTI } from './reel';
import { paroleTemporizzate, statoRiga } from './parole';

describe('parole dei sottotitoli', () => {
  it('distribuisce le parole nei primi 1,2 secondi, in ordine', () => {
    const p = paroleTemporizzate('a bb ccc', 4, 2);
    expect(p.map((x) => x.parola)).toEqual(['a', 'bb', 'ccc']);
    expect(p[0].inizio).toBe(4);
    for (let i = 1; i < p.length; i++) expect(p[i].inizio).toBeGreaterThan(p[i - 1].inizio);
    expect(p[p.length - 1].inizio).toBeLessThan(5.2);
  });

  it('le parole lunghe prendono più tempo di quelle corte', () => {
    const p = paroleTemporizzate('a bbbbbbbbbb c', 0, 2);
    expect(p[2].inizio - p[1].inizio).toBeGreaterThan(p[1].inizio - p[0].inizio);
  });

  it('accende le parole una alla volta e fa uscire la riga alla fine del momento', () => {
    const s0 = statoRiga(0);
    expect(s0.indice).toBe(0);
    expect(s0.parole[0].accesa).toBe(0);
    expect(s0.parole[s0.parole.length - 1].accesa).toBe(0);
    const metaPrima = statoRiga(0.09);
    expect(metaPrima.parole[0].accesa).toBeGreaterThan(0);
    expect(metaPrima.parole[0].accesa).toBeLessThan(1);
    const pieno = statoRiga(1.85);
    expect(pieno.parole.every((w) => w.accesa === 1)).toBe(true);
    expect(pieno.uscita).toBeGreaterThan(0);
    expect(statoRiga(1).uscita).toBe(0);
    expect(statoRiga(1).parole.map((w) => w.parola).join(' ')).toBe(MOMENTI[0].riga);
  });

  it('l\'ultima riga resta a schermo fino alla fine', () => {
    expect(statoRiga(60).indice).toBe(29);
    expect(statoRiga(60).uscita).toBe(0);
    expect(statoRiga(59.99).uscita).toBe(0);
  });

  it('la riga entra nei primi 0,3 secondi', () => {
    expect(statoRiga(2).entrata).toBe(0);
    expect(statoRiga(2.15).entrata).toBeGreaterThan(0);
    expect(statoRiga(2.4).entrata).toBe(1);
  });
  it('ogni riga resta intera e ferma almeno mezzo secondo prima di uscire', () => {
    for (const m of MOMENTI) {
      const inizio = (m.n - 1) * DURATA_MOMENTO;
      let fotogrammi = 0;
      for (let f = 0; f < DURATA_MOMENTO * 30; f++) {
        const r = statoRiga(inizio + f / 30);
        if (r.uscita === 0 && r.parole.every((w) => w.accesa === 1)) fotogrammi++;
      }
      expect(fotogrammi, `momento ${m.n}: ${m.riga}`).toBeGreaterThanOrEqual(15);
    }
  });
});
