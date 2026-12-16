import { easeOutCubic, range } from '../core/ease';
import { DURATA_MOMENTO } from './reel';
import { momentoA } from './tempo';

/** Come entra la camera a ogni taglio: da vicino, di lato, dall'alto, ruotando, da dentro. */
export type Mossa = 'spinta' | 'frusta' | 'caduta' | 'giro' | 'arretra';

/** Una mossa per momento, nell'ordine della scaletta (30). */
export const MOSSE: readonly Mossa[] = [
  'spinta', 'frusta', 'caduta',
  'spinta', 'giro', 'frusta', 'caduta',
  'frusta', 'spinta', 'giro',
  'arretra', 'spinta', 'frusta', 'arretra',
  'caduta', 'spinta', 'giro', 'frusta',
  'spinta', 'caduta', 'frusta', 'arretra',
  'giro', 'frusta', 'caduta',
  'spinta', 'arretra', 'frusta',
  'caduta', 'spinta',
];

export const BASE_Z = 10;
/** Secondi in cui la camera si assesta dopo il taglio. */
const ASSESTA = 0.45;
/** Quanto si avvicina piano piano durante il momento. */
const AVVICINA = 0.35;

export type Inquadratura = { x: number; y: number; z: number; roll: number };

/** Posizione e rotazione della camera a `t`: scatto al taglio, poi si assesta e si avvicina piano. */
export const inquadratura = (t: number): Inquadratura => {
  const { indice, lt } = momentoA(t);
  const k = 1 - easeOutCubic(range(lt, 0, ASSESTA));
  const verso = indice % 2 === 0 ? 1 : -1;
  const c: Inquadratura = { x: 0, y: 0, z: BASE_Z - AVVICINA * (lt / DURATA_MOMENTO), roll: 0 };
  switch (MOSSE[indice]) {
    case 'spinta':
      return { ...c, z: c.z + 1.6 * k };
    case 'frusta':
      return { ...c, x: verso * 2.4 * k, roll: verso * 0.16 * k };
    case 'caduta':
      return { ...c, y: 2 * k };
    case 'giro':
      return { ...c, z: c.z + 0.6 * k, roll: verso * 0.4 * k };
    case 'arretra':
      return { ...c, z: c.z - 2.2 * k };
    default:
      return c;
  }
};
