import { clamp, easeOutCubic } from '../core/ease';
import { DURATA_MOMENTO, MOMENTI } from './reel';
import { momentoA } from './tempo';

/** Le parole si accendono dentro questa finestra dall'inizio del momento. */
const FINESTRA = 1.2;
/** Quanto ci mette una parola ad accendersi. */
const ACCENSIONE = 0.18;
const ENTRATA = 0.3;
const USCITA = 0.25;
/** Peso fisso per parola, oltre alle lettere: anche «e» prende un attimo. */
const PESO_BASE = 2;

export type ParolaTempo = { parola: string; inizio: number };

export const paroleTemporizzate = (riga: string, inizio: number, durata: number): ParolaTempo[] => {
  const parole = riga.split(/\s+/).filter(Boolean);
  const pesi = parole.map((p) => p.length + PESO_BASE);
  const totale = pesi.reduce((a, b) => a + b, 0);
  const finestra = Math.min(FINESTRA, durata);
  let accumulato = 0;
  return parole.map((parola, i) => {
    const t = inizio + (finestra * accumulato) / totale;
    accumulato += pesi[i];
    return { parola, inizio: t };
  });
};

export type StatoRiga = {
  indice: number;
  parole: Array<{ parola: string; accesa: number }>;
  entrata: number;
  uscita: number;
};

export const statoRiga = (t: number): StatoRiga => {
  const { indice, lt } = momentoA(t);
  const inizio = indice * DURATA_MOMENTO;
  const tl = inizio + lt;
  const parole = paroleTemporizzate(MOMENTI[indice].riga, inizio, DURATA_MOMENTO).map((w) => ({
    parola: w.parola,
    accesa: clamp((tl - w.inizio) / ACCENSIONE, 0, 1),
  }));
  const ultima = indice === MOMENTI.length - 1;
  return {
    indice,
    parole,
    entrata: clamp(lt / ENTRATA, 0, 1),
    uscita: ultima ? 0 : clamp((lt - (DURATA_MOMENTO - USCITA)) / USCITA, 0, 1),
  };
};

/** Di quanti pixel sale e quanto è sfocata una parola mentre compare. */
const SALITA_PAROLA = 18;
const SFOCATURA_PAROLA = 8;

/**
 * Aspetto di una parola dei sottotitoli: come i titoli dal vivo di Apple Clips,
 * la parola non detta non c'è; quando viene detta sale, si mette a fuoco ed è bianca piena.
 */
export const aspettoParola = (accesa: number): { opacita: number; sale: number; sfocatura: number } => {
  const e = easeOutCubic(clamp(accesa, 0, 1));
  return { opacita: e, sale: (1 - e) * SALITA_PAROLA, sfocatura: (1 - e) * SFOCATURA_PAROLA };
};
