import { describe, expect, it } from 'vitest';
import { leggiVoto } from './voto';

describe('leggiVoto', () => {
  it('legge voto e recensioni dalla scritta della home', () => {
    expect(leggiVoto('★★★★★ 5,0 · 70 recensioni')).toEqual({ voto: '5,0', recensioni: 70 });
    expect(leggiVoto('Testo prima\n4,9 · 112 recensioni su Google')).toEqual({ voto: '4,9', recensioni: 112 });
  });

  it('accetta il punto come separatore e lo riporta alla virgola', () => {
    expect(leggiVoto('5.0 · 8 recensioni')).toEqual({ voto: '5,0', recensioni: 8 });
  });

  it('restituisce null se la scritta cambia', () => {
    expect(leggiVoto('Parlano gli artisti.')).toBeNull();
    expect(leggiVoto('')).toBeNull();
    expect(leggiVoto('70 recensioni')).toBeNull();
  });
});
