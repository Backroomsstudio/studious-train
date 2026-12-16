export const clamp = (v: number, min: number, max: number): number => Math.min(max, Math.max(min, v));

export const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;

/** 0 prima di a, 1 da b in poi, lineare in mezzo. */
export const range = (t: number, a: number, b: number): number => {
  if (b <= a) return t >= b ? 1 : 0;
  return clamp((t - a) / (b - a), 0, 1);
};

export const easeOutCubic = (x: number): number => 1 - (1 - x) ** 3;

export const easeInOutCubic = (x: number): number => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);

const BACK = 1.70158;
export const easeOutBack = (x: number): number => 1 + (BACK + 1) * (x - 1) ** 3 + BACK * (x - 1) ** 2;
