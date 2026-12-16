import { PAGINE } from '../data/storyboard';
import { clamp, easeInOutCubic, lerp, range } from './ease';
import { beatAt } from './timeline';
import type { Beat, Timeline, Vec3 } from './types';

/** Distanza tra una pagina e la successiva lungo l'asse x del mondo. */
export const STATION_GAP = 16;
/** Secondi di passaggio dall'inquadratura precedente all'inizio di ogni battuta. */
export const BLEND = 1.5;
/** Campo visivo verticale della camera, in gradi. */
export const VFOV = 35;

export type CameraPose = { pos: Vec3; target: Vec3 };

export const stationX = (indicePagina: number): number => indicePagina * STATION_GAP;

export const pageIndex = (pagina: string): number => Math.max(0, (PAGINE as readonly string[]).indexOf(pagina));

/** Distanza perché una larghezza orizzontale stia tutta in quadro. */
export const fitDistance = (larghezza: number, vfovDeg: number, aspect: number): number =>
  larghezza / 2 / (Math.tan((vfovDeg * Math.PI) / 360) * aspect);

const lerp3 = (a: Vec3, b: Vec3, k: number): Vec3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const add3 = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

/** Allontana la camera lungo l'asse di vista se lo schermo è troppo stretto per la larghezza utile. */
const fit = (pos: Vec3, target: Vec3, larghezza: number, aspect: number): Vec3 => {
  const dir: Vec3 = [pos[0] - target[0], pos[1] - target[1], pos[2] - target[2]];
  const d = Math.hypot(...dir);
  const needed = fitDistance(larghezza, VFOV, aspect);
  if (d === 0 || needed <= d) return pos;
  const k = needed / d;
  return [target[0] + dir[0] * k, target[1] + dir[1] * k, target[2] + dir[2] * k];
};

/** Posa della camera dentro una battuta, con `k` da 0 (inizio) a 1 (fine). */
const shotPose = (beat: Beat, k: number, aspect: number): CameraPose => {
  const offset: Vec3 = [stationX(pageIndex(beat.pagina)), 0, 0];
  const target = add3(beat.shot.guarda, offset);
  const pos = add3(lerp3(beat.shot.da, beat.shot.a, easeInOutCubic(k)), offset);
  return { pos: fit(pos, target, beat.shot.larghezza, aspect), target };
};

/** Posa della camera al tempo t: deriva dentro la battuta, passaggio morbido all'inizio di ognuna. */
export const cameraAt = (tl: Timeline, t: number, aspect: number): CameraPose => {
  const tt = clamp(t, 0, tl.durata - 1e-9);
  const beat = beatAt(tl, tt);
  const own = shotPose(beat, range(tt, beat.inizio, beat.fine), aspect);
  const lt = tt - beat.inizio;
  if (beat.indice === 0 || lt >= BLEND) return own;
  const prev = shotPose(tl.beats[beat.indice - 1], 1, aspect);
  const k = easeInOutCubic(lt / BLEND);
  return { pos: lerp3(prev.pos, own.pos, k), target: lerp3(prev.target, own.target, k) };
};
