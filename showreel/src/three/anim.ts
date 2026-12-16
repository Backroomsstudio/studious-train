import { easeOutBack, easeOutCubic, range } from '../core/ease';

/** 0→1 con easing tra t0 e t0+dur (secondi locali). */
export const appear = (t: number, t0: number, dur = 0.6): number => easeOutCubic(range(t, t0, t0 + dur));

/** Come appear, con un leggero rimbalzo finale. */
export const pop = (t: number, t0: number, dur = 0.5): number => easeOutBack(range(t, t0, t0 + dur));
