import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { COLORI } from '../three/theme';
import { aspettoParola } from './parole';
import { DURATA_REEL, MOMENTI } from './reel';
import { lampoBianco, LAMPO_MASSIMO, sezioneA } from './tempo';
import { TINTE_SCRITTE } from './tinte';

const leggi = (rel: string): string => readFileSync(new URL(rel, import.meta.url), 'utf8');
const SCENE = readdirSync(new URL('./scene/', import.meta.url)).filter((f) => f.endsWith('.tsx'));
/** Tutto quello che disegna il reel: scene, barra in alto, sottotitoli e il kit 3D del reel. */
const GRAFICA = [
  ...SCENE.map((f) => `./scene/${f}`),
  './Hud.tsx',
  './Sottotitoli.tsx',
  '../three/reel/Oggetti.tsx',
  '../three/reel/Particelle.tsx',
  '../three/reel/Scie.tsx',
  '../three/reel/Sfondo.tsx',
];
/** Arancio firma, blu accento, viola e grigi: nel reel non ci sono più. */
const COLORI_FUORI = /COLORI\.(firma|accento|grigio)\b|#FF4A1C|#1F4BFF|#7F9BFF|#8A8A90|#8B3DFF|rgba\(255,\s*74,\s*28|rgba\(31,\s*75,\s*255/i;

describe('stile del reel', () => {
  it('le scritte hanno due soli colori, bianco e oro', () => {
    expect(TINTE_SCRITTE).toEqual({ bianco: COLORI.bianco, oro: COLORI.oro });
  });

  it('le scene scrivono solo con i componenti bianco/oro, mai con Txt, Testo3D o Chip diretti', () => {
    const diretti = /import\s*\{[^}]*\b(Txt|Testo3D|Chip)\b[^}]*\}\s*from\s*'\.\.\/\.\.\/three\/(Txt|kit|reel\/Testo3D)'/;
    for (const f of SCENE.filter((x) => x !== 'scritte.tsx')) expect(leggi(`./scene/${f}`), f).not.toMatch(diretti);
  });

  it('nessuna grafica del reel usa arancio, blu, viola o grigio', () => {
    for (const f of GRAFICA) expect(leggi(f), f).not.toMatch(COLORI_FUORI);
  });

  it('i prodotti 3D del reel hanno il dettaglio in oro, non in arancio', () => {
    expect(leggi('./scene/PerTe.tsx')).toMatch(/<Product\b[^>]*\baccento=\{TONI_REEL\.oro\}/);
  });

  it('la post-produzione non ha grana né separazione dei colori', () => {
    expect(leggi('../three/reel/Effetti.tsx')).not.toMatch(/\bNoise\b|ChromaticAberration|Glitch/);
  });

  it('la sfida in diretta non trema più', () => {
    expect(leggi('./scene/Dirette.tsx')).not.toMatch(/trema/);
  });

  it('la scaletta non usa il suono glitch', () => {
    for (const m of MOMENTI) expect(m.sfx.map((c) => c.id), `momento ${m.n}`).not.toContain('glitch');
  });

  it('il lampo bianco è leggero e arriva solo nei primi istanti di una nuova sezione', () => {
    expect(LAMPO_MASSIMO).toBeLessThanOrEqual(0.12);
    let acceso = 0;
    for (let f = 0; f <= DURATA_REEL * 30; f++) {
      const t = f / 30;
      const l = lampoBianco(t);
      expect(l, `t ${t}`).toBeGreaterThanOrEqual(0);
      expect(l, `t ${t}`).toBeLessThanOrEqual(LAMPO_MASSIMO);
      if (sezioneA(t).lt >= 0.2 || t < 0.2) expect(l, `t ${t}`).toBe(0);
      if (l > 0) acceso++;
    }
    expect(acceso).toBeGreaterThan(0);
  });

  it('nei sottotitoli una parola non ancora detta è invisibile, poi diventa bianca piena', () => {
    expect(aspettoParola(0).opacita).toBe(0);
    expect(aspettoParola(1)).toEqual({ opacita: 1, sale: 0, sfocatura: 0 });
    expect(aspettoParola(0.5).opacita).toBeGreaterThan(0);
    expect(aspettoParola(0.5).opacita).toBeLessThan(1);
  });
});
