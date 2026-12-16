import { describe, expect, it } from 'vitest';
import { comandiInForme, type Comando } from './glifi';

/** Quadrato in coordinate di schermo (y in giù), nel verso indicato. */
const quadrato = (x: number, y: number, l: number, orario: boolean): Comando[] => {
  const p = orario
    ? [[x, y], [x + l, y], [x + l, y + l], [x, y + l]]
    : [[x, y], [x, y + l], [x + l, y + l], [x + l, y]];
  return [
    { type: 'M', x: p[0][0], y: p[0][1] },
    ...p.slice(1).map(([px, py]) => ({ type: 'L' as const, x: px, y: py })),
    { type: 'Z' },
  ];
};

describe('comandiInForme', () => {
  it('un contorno chiuso dà una forma senza buchi, con la y girata', () => {
    const forme = comandiInForme(quadrato(0, 0, 10, true));
    expect(forme).toHaveLength(1);
    expect(forme[0].holes).toHaveLength(0);
    const ys = forme[0].getPoints().map((p) => p.y);
    expect(Math.max(...ys)).toBeCloseTo(0);
    expect(Math.min(...ys)).toBeCloseTo(-10);
  });

  it('un contorno interno di verso opposto diventa un buco', () => {
    const forme = comandiInForme([...quadrato(0, 0, 10, true), ...quadrato(3, 3, 4, false)]);
    expect(forme).toHaveLength(1);
    expect(forme[0].holes).toHaveLength(1);
  });

  it('due contorni separati dello stesso verso sono due forme', () => {
    const forme = comandiInForme([...quadrato(0, 0, 10, true), ...quadrato(20, 0, 10, true)]);
    expect(forme).toHaveLength(2);
  });

  it('il verso dei pieni lo decide il contorno più grande, in qualunque verso sia', () => {
    const forme = comandiInForme([...quadrato(0, 0, 10, false), ...quadrato(3, 3, 4, true)]);
    expect(forme).toHaveLength(1);
    expect(forme[0].holes).toHaveLength(1);
  });

  it('curve quadratiche e cubiche sono accettate; niente contorni dà niente forme', () => {
    const forme = comandiInForme([
      { type: 'M', x: 0, y: 0 },
      { type: 'Q', x1: 5, y1: -5, x: 10, y: 0 },
      { type: 'C', x1: 12, y1: 5, x2: 8, y2: 10, x: 5, y: 10 },
      { type: 'L', x: 0, y: 10 },
      { type: 'Z' },
    ]);
    expect(forme).toHaveLength(1);
    expect(comandiInForme([])).toEqual([]);
  });
});
