import { useMemo, type ReactNode } from 'react';
import * as THREE from 'three';
import { Line, RoundedBox } from '@react-three/drei';
import type { ThreeElements } from '@react-three/fiber';
import { wrapLines } from '../core/textLayout';
import { appear } from './anim';
import { measureText, Txt } from './Txt';
import { COLORI, FONT, type FontId } from './theme';

type GroupProps = Omit<ThreeElements['group'], 'children'>;

/* ---------- Parole che entrano una dopo l'altra ---------- */

export type KineticProps = GroupProps & {
  lines: string[];
  size: number;
  /** Tempo locale (s) e istante di partenza. */
  t: number;
  t0?: number;
  stagger?: number;
  dur?: number;
  font?: FontId;
  colors?: string[];
  lineHeight?: number;
  align?: 'left' | 'center';
  uppercase?: boolean;
  /** Se data, ogni riga va a capo entro questa larghezza (il colore resta quello della riga d'origine). */
  maxWidth?: number;
};

export const Kinetic = ({
  lines,
  size,
  t,
  t0 = 0,
  stagger = 0.09,
  dur = 0.7,
  font = 'display',
  colors = [],
  lineHeight = 1.08,
  align = 'left',
  uppercase = false,
  maxWidth,
  ...group
}: KineticProps) => {
  const layout = useMemo(() => {
    const space = measureText('a a', font, size) - measureText('aa', font, size);
    const righe = lines.flatMap((raw, colore) => {
      const text = uppercase ? raw.toUpperCase() : raw;
      const parts = maxWidth ? wrapLines(text, (x) => measureText(x, font, size), maxWidth) : [text];
      return parts.map((testo) => ({ testo, colore }));
    });
    let n = 0;
    return righe.map(({ testo, colore }, li) => {
      const words = testo.split(' ').filter(Boolean);
      const widths = words.map((w) => measureText(w, font, size));
      const total = widths.reduce((a, b) => a + b, 0) + space * (words.length - 1);
      let x = align === 'center' ? -total / 2 : 0;
      return words.map((word, wi) => {
        const item = { word, x, y: -li * size * lineHeight, i: n++, line: li, colore };
        x += widths[wi] + space;
        return item;
      });
    });
  }, [lines, size, font, lineHeight, align, uppercase, maxWidth]);
  return (
    <group {...group}>
      {layout.flat().map(({ word, x, y, i, line, colore }) => {
        const k = appear(t, t0 + i * stagger, dur);
        return (
          <Txt
            key={`${line}-${i}`}
            text={word}
            size={size}
            font={font}
            color={colors[colore] ?? COLORI.nero}
            position={[x, y - (1 - k) * size * 0.55, 0]}
            rotation={[(1 - k) * 0.6, 0, 0]}
            opacity={k}
            lineHeight={lineHeight}
          />
        );
      })}
    </group>
  );
};

/* ---------- Lastra arrotondata ---------- */

export type CardProps = GroupProps & {
  w: number;
  h: number;
  d?: number;
  r?: number;
  color?: string;
  /** Comparsa 0→1. */
  k?: number;
  children?: ReactNode;
};

export const Card = ({ w, h, d = 0.12, r = 0.14, color = COLORI.bianco, k = 1, children, ...group }: CardProps) => {
  if (k <= 0.001) return null;
  const s = 0.86 + 0.14 * k;
  return (
    <group {...group}>
      <group position={[0, -(1 - k) * 0.6, 0]} scale={[s, s, s]}>
        <RoundedBox args={[w, h, d]} radius={Math.min(r, w / 2 - 0.01, h / 2 - 0.01)} smoothness={4}>
          <meshStandardMaterial color={color} roughness={0.6} metalness={0} />
        </RoundedBox>
        <group position={[0, 0, d / 2 + 0.003]}>{children}</group>
      </group>
    </group>
  );
};

/* ---------- Pillola con testo ---------- */

export type ChipProps = GroupProps & {
  text: string;
  size?: number;
  bg?: string;
  fg?: string;
  dot?: string;
  font?: FontId;
  k?: number;
  /** Allineamento della pillola rispetto alla sua posizione. */
  align?: 'left' | 'center';
};

export const chipWidth = (text: string, size = 0.24, font: FontId = 'body', dot = false): number =>
  measureText(text, font, size, font === 'body' ? 700 : FONT[font].weight) + size * 1.6 + (dot ? size * 1.1 : 0);

export const Chip = ({ text, size = 0.24, bg = COLORI.nero, fg = COLORI.bianco, dot, font = 'body', k = 1, align = 'left', ...group }: ChipProps) => {
  if (k <= 0.001) return null;
  const w = chipWidth(text, size, font, Boolean(dot));
  const h = size * 2.1;
  const x0 = align === 'left' ? w / 2 : 0;
  const s = 0.7 + 0.3 * k;
  return (
    <group {...group}>
      <group position={[x0, 0, 0]} scale={[s, s, s]}>
        <RoundedBox args={[w, h, 0.07]} radius={h / 2 - 0.005} smoothness={4}>
          <meshStandardMaterial color={bg} roughness={0.5} />
        </RoundedBox>
        {dot && (
          <mesh position={[-w / 2 + size * 0.95, 0, 0.04]}>
            <circleGeometry args={[size * 0.28, 24]} />
            <meshBasicMaterial color={dot} toneMapped={false} />
          </mesh>
        )}
        <Txt
          text={text}
          size={size}
          font={font}
          weight={font === 'body' ? 700 : undefined}
          color={fg}
          anchorY="middle"
          position={[-w / 2 + size * 0.8 + (dot ? size * 1.1 : 0), 0, 0.045]}
          opacity={k}
        />
      </group>
    </group>
  );
};

/* ---------- Numero che sale ---------- */

export type CounterProps = GroupProps & {
  to: number;
  t: number;
  t0?: number;
  dur?: number;
  size?: number;
  color?: string;
  suffix?: string;
  align?: 'left' | 'center' | 'right';
};

export const Counter = ({ to, t, t0 = 0, dur = 1.4, size = 0.8, color = COLORI.nero, suffix = '', align = 'left', ...group }: CounterProps) => {
  const k = appear(t, t0, dur);
  if (k <= 0.001) return null;
  const value = Math.round(to * k).toLocaleString('it-IT');
  return <Txt text={`${value}${suffix}`} size={size} font="display" color={color} align={align} opacity={Math.min(1, k * 3)} {...group} />;
};

/* ---------- Linea di richiamo che si disegna ---------- */

export type CalloutProps = {
  points: [number, number, number][];
  k: number;
  color?: string;
  width?: number;
};

export const Callout = ({ points, k, color = COLORI.nero, width = 2 }: CalloutProps) => {
  const partial = useMemo(() => {
    const segs = points.slice(1).map((p, i) => new THREE.Vector3(...p).distanceTo(new THREE.Vector3(...points[i])));
    const total = segs.reduce((a, b) => a + b, 0);
    let left = total * k;
    const out: [number, number, number][] = [points[0]];
    for (let i = 0; i < segs.length && left > 0; i++) {
      const f = Math.min(1, left / segs[i]);
      const a = new THREE.Vector3(...points[i]);
      const b = new THREE.Vector3(...points[i + 1]);
      out.push(a.lerp(b, f).toArray() as [number, number, number]);
      left -= segs[i];
    }
    return out;
  }, [points, k]);
  if (k <= 0.001) return null;
  return (
    <group>
      <mesh position={points[0]}>
        <sphereGeometry args={[0.07, 16, 16]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>
      {partial.length > 1 && <Line points={partial} color={color} lineWidth={width} />}
    </group>
  );
};

/* ---------- Ombra morbida a terra ---------- */

let shadowTex: THREE.CanvasTexture | null = null;
const shadowTexture = (): THREE.CanvasTexture => {
  if (shadowTex) return shadowTex;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgba(0,0,0,0.55)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  shadowTex = new THREE.CanvasTexture(c);
  return shadowTex;
};

export const Shadow = ({ w, d, opacity = 0.35, ...group }: GroupProps & { w: number; d: number; opacity?: number }) => (
  <group {...group}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
      <planeGeometry args={[w, d]} />
      <meshBasicMaterial map={shadowTexture()} transparent opacity={opacity} depthWrite={false} toneMapped={false} />
    </mesh>
  </group>
);
