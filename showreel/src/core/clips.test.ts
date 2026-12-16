import { describe, expect, test } from 'vitest';
import { config } from '../data/presentationConfig';
import { clipTime, storieInVideo } from './clips';

describe('clipTime', () => {
  test('starts at the chosen second before and at the start of the page', () => {
    expect(clipTime(-2, 5, 34)).toBe(5);
    expect(clipTime(0, 5, 34)).toBe(5);
  });

  test('advances with the page and snaps to the 30 fps grid', () => {
    expect(clipTime(1.234, 5, 34)).toBeCloseTo(6.233, 3);
    expect(clipTime(2.5, 2.5, 44)).toBe(5);
  });

  test('loops back to the chosen second instead of running past the end', () => {
    // 20 → 26.7 sono 6.7 s di clip: a 8 s dalla pagina si è a 1.3 s dal nuovo giro.
    expect(clipTime(8, 20, 26.7)).toBeCloseTo(21.3, 3);
    expect(clipTime(8, 20, 26.7)).toBeLessThan(26.7);
  });

  test('stays inside the clip when the chosen second is past its end', () => {
    const t = clipTime(3, 40, 30);
    expect(t).toBeGreaterThanOrEqual(0);
    expect(t).toBeLessThan(30);
  });
});

describe('storie in config', () => {
  test('every story starts inside its own length and has a file and a poster', () => {
    for (const s of config.media.storie) {
      expect(s.da, s.id).toBeGreaterThanOrEqual(0);
      expect(s.da, s.id).toBeLessThan(s.durata);
      expect(s.file).toBe(`assets/storie/${s.id}.mp4`);
      expect(s.poster).toBe(`assets/storie/${s.id}.jpg`);
    }
  });

  test('the video shows three stories, all present in the list', () => {
    const scelte = storieInVideo(config.media);
    expect(scelte.map((s) => s.id)).toEqual(config.media.storieInVideo);
    expect(scelte).toHaveLength(3);
  });

  test('ids are unique', () => {
    const ids = config.media.storie.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
