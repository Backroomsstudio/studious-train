import { clamp } from '../core/ease';
import { DURATA_MOMENTO, DURATA_REEL, MOMENTI, type SfxId } from './reel';

export type Suono = { id: SfxId; da: number };

/** Tutti gli effetti della scaletta, ognuno al secondo in cui suona, in ordine. */
export const codaSuoni = (): Suono[] =>
  MOMENTI.flatMap((m) => m.sfx.map((c) => ({ id: c.id, da: (m.n - 1) * DURATA_MOMENTO + c.a }))).sort((a, b) => a.da - b.da);

/**
 * Guadagno generale di musica ed effetti: misurato sul file finale, i colpi bassi sopra la musica
 * arrivavano a −0,1 dBFS; con 0,8 il picco resta sotto −1 dBFS.
 */
const GUADAGNO = 0.8;

/** La musica resta sotto agli effetti. */
export const VOLUME_MUSICA = 0.5 * GUADAGNO;
const ENTRATA = 0.4;
const USCITA = 1.2;

/** Volume della musica al secondo `t` del reel: entra in fretta, esce in dissolvenza alla fine. */
export const volumeMusica = (t: number): number =>
  VOLUME_MUSICA * clamp(Math.min(t / ENTRATA, (DURATA_REEL - t) / USCITA), 0, 1);

/** Livello di ogni effetto: i colpi bassi pieni, i click e i tic più discreti. */
const LIVELLI_SFX: Record<SfxId, number> = {
  whoosh: 0.55,
  swoosh: 0.5,
  impatto: 0.75,
  sub: 0.8,
  salita: 0.45,
  click: 0.5,
  tic: 0.4,
  glitch: 0.45,
  timbro: 0.65,
  scintille: 0.35,
  pop: 0.45,
  ding: 0.5,
};

export const VOLUME_SFX = Object.fromEntries(Object.entries(LIVELLI_SFX).map(([id, v]) => [id, v * GUADAGNO])) as Record<SfxId, number>;
