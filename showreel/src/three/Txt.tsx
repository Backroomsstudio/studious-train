import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { ThreeElements } from '@react-three/fiber';
import { fitFont, type Measure } from '../core/textLayout';
import { FONT, type FontId } from './theme';

/** Pixel di canvas per unità del mondo: abbastanza per testi nitidi a 1080p. */
const PPU = 220;
const MAX_CANVAS = 4096;

let measureCtx: CanvasRenderingContext2D | null = null;
const ctx = (): CanvasRenderingContext2D => {
  measureCtx ??= document.createElement('canvas').getContext('2d')!;
  return measureCtx;
};

const setFont = (c: CanvasRenderingContext2D, font: FontId, weight: number, px: number, tracking: number) => {
  c.font = `${weight} ${px}px "${FONT[font].family}"`;
  c.letterSpacing = `${tracking * px}px`;
};

/** Larghezza di un testo in unità del mondo. */
export const measureText = (text: string, font: FontId, size: number, weight = FONT[font].weight, tracking = 0): number => {
  const c = ctx();
  setFont(c, font, weight, size * PPU, tracking);
  return c.measureText(text).width / PPU;
};

export type TxtProps = Omit<ThreeElements['group'], 'children'> & {
  text: string;
  size: number;
  font?: FontId;
  weight?: number;
  color?: string;
  /** Larghezza massima: il testo va a capo e, se serve, rimpicciolisce fino a minSize. */
  maxWidth?: number;
  maxLines?: number;
  minSize?: number;
  align?: 'left' | 'center' | 'right';
  anchorY?: 'top' | 'middle' | 'bottom';
  lineHeight?: number;
  tracking?: number;
  opacity?: number;
  uppercase?: boolean;
};

type Built = { texture: THREE.CanvasTexture; w: number; h: number };

const build = (p: Required<Pick<TxtProps, 'text' | 'size' | 'font' | 'weight' | 'color' | 'maxLines' | 'minSize' | 'align' | 'lineHeight' | 'tracking'>> & { maxWidth?: number }): Built => {
  const measureAt = (size: number): Measure => (s) => measureText(s, p.font, size, p.weight, p.tracking);
  const { size, lines } = p.maxWidth
    ? fitFont(p.text, measureAt, p.maxWidth, p.maxLines, p.size, p.minSize)
    : { size: p.size, lines: p.text.split('\n') };
  const measure = measureAt(size);
  const pad = size * 0.18;
  const textW = Math.max(...lines.map(measure), 0.01);
  const lineBox = size * p.lineHeight;
  const w = textW + pad * 2;
  const h = lines.length * lineBox + pad * 2;
  const ppu = Math.min(PPU, MAX_CANVAS / w, MAX_CANVAS / h);
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(w * ppu);
  canvas.height = Math.ceil(h * ppu);
  const c = canvas.getContext('2d')!;
  setFont(c, p.font, p.weight, size * ppu, p.tracking);
  const m = c.measureText('ÀHgjq');
  const ascent = m.fontBoundingBoxAscent / ppu;
  const descent = m.fontBoundingBoxDescent / ppu;
  const baseline = (lineBox - (ascent + descent)) / 2 + ascent;
  c.fillStyle = p.color;
  c.textAlign = p.align;
  const x = p.align === 'left' ? pad : p.align === 'right' ? w - pad : w / 2;
  lines.forEach((line, i) => c.fillText(line, x * ppu, (pad + i * lineBox + baseline) * ppu));
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.premultiplyAlpha = true;
  texture.needsUpdate = true;
  return { texture, w, h };
};

/** Testo disegnato su canvas con i font della pagina, su un piano rivolto alla camera. */
export const Txt = ({
  text,
  size,
  font = 'body',
  weight,
  color = '#0B0B0C',
  maxWidth,
  maxLines = 3,
  minSize,
  align = 'left',
  anchorY = 'top',
  lineHeight = 1.18,
  tracking = 0,
  opacity = 1,
  uppercase = false,
  ...group
}: TxtProps) => {
  const shown = uppercase ? text.toUpperCase() : text;
  const built = useMemo(
    () =>
      build({
        text: shown,
        size,
        font,
        weight: weight ?? FONT[font].weight,
        color,
        maxWidth,
        maxLines,
        minSize: minSize ?? size * 0.6,
        align,
        lineHeight,
        tracking,
      }),
    [shown, size, font, weight, color, maxWidth, maxLines, minSize, align, lineHeight, tracking],
  );
  useEffect(() => () => built.texture.dispose(), [built]);
  const pad = size * 0.18;
  const ox = align === 'left' ? built.w / 2 - pad : align === 'right' ? -built.w / 2 + pad : 0;
  const oy = anchorY === 'top' ? -built.h / 2 + pad : anchorY === 'bottom' ? built.h / 2 - pad : 0;
  if (opacity <= 0.001) return null;
  return (
    <group {...group}>
      <mesh position={[ox, oy, 0]}>
        <planeGeometry args={[built.w, built.h]} />
        <meshBasicMaterial
          map={built.texture}
          transparent
          premultipliedAlpha
          opacity={opacity}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
};
