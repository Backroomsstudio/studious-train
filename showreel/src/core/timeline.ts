import { clamp } from './ease';
import type { Beat, BeatSpec, Timeline } from './types';

export const buildTimeline = (specs: readonly BeatSpec[]): Timeline => {
  let inizio = 0;
  const beats = specs.map((spec, indice): Beat => {
    const beat = { ...spec, indice, inizio, fine: inizio + spec.durata };
    inizio = beat.fine;
    return beat;
  });
  return { beats, durata: inizio };
};

export const beatAt = (tl: Timeline, t: number): Beat => {
  const found = tl.beats.find((b) => t >= b.inizio && t < b.fine);
  if (found) return found;
  return t < 0 ? tl.beats[0] : tl.beats[tl.beats.length - 1];
};

export const localTime = (beat: Beat, t: number): number => t - beat.inizio;

export const progress = (beat: Beat, t: number): number =>
  beat.durata > 0 ? clamp((t - beat.inizio) / beat.durata, 0, 1) : 1;

const EPSILON = 1e-6;

export const validateTimeline = (tl: Timeline, attesa: number): string[] => {
  const errors: string[] = [];
  const seen = new Set<string>();
  for (const b of tl.beats) {
    if (seen.has(b.id)) errors.push(`id doppio: ${b.id}`);
    seen.add(b.id);
    if (!(b.durata > 0)) errors.push(`durata non positiva: ${b.id} (${b.durata})`);
  }
  if (Math.abs(tl.durata - attesa) > EPSILON) errors.push(`durata totale ${tl.durata} s invece di ${attesa} s`);
  return errors;
};
