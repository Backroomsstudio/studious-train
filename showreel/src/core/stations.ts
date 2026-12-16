import { clamp } from './ease';
import type { Timeline } from './types';

export type Station = { numero: number; pagina: string; inizio: number; fine: number };

/** Pagine della presentazione: battute consecutive della stessa pagina diventano una stazione. */
export const stationsOf = (tl: Timeline): Station[] =>
  tl.beats.reduce<Station[]>((acc, b) => {
    const last = acc[acc.length - 1];
    if (last && last.pagina === b.pagina) return [...acc.slice(0, -1), { ...last, fine: b.fine }];
    return [...acc, { numero: acc.length + 1, pagina: b.pagina, inizio: b.inizio, fine: b.fine }];
  }, []);

export const stationAt = (stations: readonly Station[], t: number): Station =>
  stations.find((s) => t >= s.inizio && t < s.fine) ?? (t < 0 ? stations[0] : stations[stations.length - 1]);

const HASH = /^#s(\d+)$/;

/** `#s3` → 3. Valori non validi → 1; fuori intervallo → saturati in 1..n. */
export const parseHash = (hash: string, n: number): number => {
  const m = HASH.exec(hash.trim());
  return m ? clamp(Number(m[1]), 1, n) : 1;
};

export const nextStation = (n: number, corrente: number): number => Math.min(n, corrente + 1);

export const prevStation = (corrente: number): number => Math.max(1, corrente - 1);
