import { describe, expect, it } from 'vitest';
import { copyViolations } from '../core/copyRules';
import dati from './datiSito.json';
import { DURATA_MOMENTO, DURATA_REEL, MOMENTI, PAROLE_VIETATE, SEZIONI, SFX } from './reel';

describe('scaletta del reel', () => {
  it('ha 30 momenti da 2 secondi, numerati da 1 a 30, per 60 secondi', () => {
    expect(MOMENTI).toHaveLength(30);
    expect(MOMENTI.map((m) => m.n)).toEqual(Array.from({ length: 30 }, (_, i) => i + 1));
    expect(DURATA_MOMENTO * MOMENTI.length).toBe(DURATA_REEL);
    expect(DURATA_REEL).toBe(60);
  });

  it('ogni riga rispetta le regole di scrittura e sta in due righe', () => {
    for (const m of MOMENTI) {
      expect(copyViolations(m.riga), `momento ${m.n}`).toEqual([]);
      expect(m.riga.length, `momento ${m.n}: ${m.riga}`).toBeLessThanOrEqual(46);
      for (const v of PAROLE_VIETATE) expect(m.riga.toLowerCase()).not.toContain(v);
    }
  });

  it('ogni momento ha almeno un effetto sonoro, dentro i suoi 2 secondi e tra quelli che esistono', () => {
    for (const m of MOMENTI) {
      expect(m.sfx.length, `momento ${m.n}`).toBeGreaterThan(0);
      for (const c of m.sfx) {
        expect(SFX).toContain(c.id);
        expect(c.a).toBeGreaterThanOrEqual(0);
        expect(c.a).toBeLessThan(DURATA_MOMENTO);
      }
    }
  });

  it('le sezioni sono in ordine, contigue e coprono tutti i momenti', () => {
    const viste = MOMENTI.map((m) => m.sezione).filter((s, i, a) => s !== a[i - 1]);
    expect(viste).toEqual(SEZIONI.map((s) => s.id));
    for (const s of SEZIONI) expect(copyViolations(s.etichetta, { titolo: true })).toEqual([]);
  });

  it('usa le parole di Luca e i numeri letti dal sito', () => {
    const testo = MOMENTI.map((m) => m.riga).join(' ');
    expect(testo).toContain('400 follower in 3 mesi');
    expect(testo).toContain('Sold out ogni settimana');
    expect(testo).toContain(`${dati.voto} su Google`);
    expect(testo).toContain(`${dati.recensioni} recensioni`);
  });

  it('i dati del sito hanno voto e numero di recensioni', () => {
    expect(dati.voto).toMatch(/^\d,\d$/);
    expect(Number.isInteger(dati.recensioni)).toBe(true);
  });
});
