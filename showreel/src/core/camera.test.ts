import { describe, expect, test } from 'vitest';
import { storyboard16x9 } from '../data/storyboard';
import { cameraAt, fitDistance, STATION_GAP, stationX, BLEND } from './camera';
import { buildTimeline } from './timeline';
import type { Vec3 } from './types';

const tl = buildTimeline(storyboard16x9);
const WIDE = 16 / 9;
const dist = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const near = (a: Vec3, b: Vec3, eps = 1e-6) => expect(dist(a, b)).toBeLessThan(eps);

describe('stationX', () => {
  test('stations are spaced along x', () => {
    expect(stationX(0)).toBe(0);
    expect(stationX(3)).toBe(3 * STATION_GAP);
  });
});

describe('fitDistance', () => {
  test('a narrow screen needs the camera further away for the same width', () => {
    expect(fitDistance(10, 35, WIDE)).toBeLessThan(fitDistance(10, 35, 0.46));
  });

  test('matches the pinhole formula', () => {
    const d = fitDistance(10, 35, 1);
    expect(5 / d).toBeCloseTo(Math.tan((17.5 * Math.PI) / 180));
  });
});

describe('cameraAt', () => {
  const [b1, b2] = tl.beats;

  test('the first beat starts on its own shot', () => {
    near(cameraAt(tl, 0, WIDE).pos, b1.shot.da);
  });

  test('a new beat starts exactly where the previous one ended', () => {
    const endOfFirst = cameraAt(tl, b1.fine - 1e-9, WIDE);
    const startOfSecond = cameraAt(tl, b2.inizio, WIDE);
    near(startOfSecond.pos, endOfFirst.pos, 1e-3);
    near(startOfSecond.target, endOfFirst.target, 1e-3);
  });

  test('after the blend the camera follows the beat own shot, offset to its station', () => {
    const studio = tl.beats.find((b) => b.pagina === 'studio')!;
    const cam = cameraAt(tl, studio.fine - 1e-9, WIDE);
    const x = stationX(1);
    near(cam.pos, [studio.shot.a[0] + x, studio.shot.a[1], studio.shot.a[2]], 1e-3);
    near(cam.target, [studio.shot.guarda[0] + x, studio.shot.guarda[1], studio.shot.guarda[2]]);
    expect(BLEND).toBeLessThan(studio.durata);
  });

  test('on a narrow screen the camera backs off to keep the useful width in frame', () => {
    const t = tl.beats[4].inizio + 3;
    const wide = cameraAt(tl, t, WIDE);
    const narrow = cameraAt(tl, t, 0.46);
    expect(dist(narrow.pos, narrow.target)).toBeGreaterThanOrEqual(fitDistance(tl.beats[4].shot.larghezza, 35, 0.46) - 1e-6);
    expect(dist(narrow.pos, narrow.target)).toBeGreaterThan(dist(wide.pos, wide.target));
  });

  test('times outside the video clamp to the first and last frame', () => {
    near(cameraAt(tl, -5, WIDE).pos, cameraAt(tl, 0, WIDE).pos);
    near(cameraAt(tl, 500, WIDE).pos, cameraAt(tl, tl.durata - 1e-9, WIDE).pos, 1e-3);
  });
});
