import { clamp } from './ease';
import { nextStation, prevStation, type Station } from './stations';

/** Dove si trova la presentazione: la pagina (1..n) e il tempo globale. */
export type Playhead = { stazione: number; t: number };

/** Ci si ferma appena prima della fine della pagina, così il tempo resta dentro la pagina. */
export const FERMO = 0.001;

const pagina = (stations: readonly Station[], n: number): Station =>
  stations[clamp(Math.round(n) || 1, 1, stations.length) - 1];

/** La pagina `n` dal suo primo secondo. */
export const parti = (stations: readonly Station[], n: number): Playhead => {
  const s = pagina(stations, n);
  return { stazione: s.numero, t: s.inizio };
};

/** La pagina `n` già completa, ferma sull'ultimo fotogramma. */
export const completa = (stations: readonly Station[], n: number): Playhead => {
  const s = pagina(stations, n);
  return { stazione: s.numero, t: s.fine - FERMO };
};

/** Pagina scelta da hash o puntini, riportata nell'intervallo 1..n. */
export const vaiA = parti;

/** Avanza di `dt` secondi senza superare la fine della pagina corrente. */
export const tick = (p: Playhead, dt: number, stations: readonly Station[]): Playhead => {
  if (!(dt > 0)) return p;
  const fine = pagina(stations, p.stazione).fine - FERMO;
  return { ...p, t: Math.min(p.t + dt, fine) };
};

export const inPausa = (p: Playhead, stations: readonly Station[]): boolean =>
  p.t >= pagina(stations, p.stazione).fine - FERMO;

/** Avanti: la pagina dopo, dall'inizio. Sull'ultima la mostra completa. */
export const avanti = (p: Playhead, stations: readonly Station[]): Playhead =>
  p.stazione >= stations.length ? completa(stations, stations.length) : parti(stations, nextStation(stations.length, p.stazione));

/** Indietro: la pagina prima, già completa. Sulla prima la mostra completa. */
export const indietro = (p: Playhead, stations: readonly Station[]): Playhead => completa(stations, prevStation(p.stazione));
