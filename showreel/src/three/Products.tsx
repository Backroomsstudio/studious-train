import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { ThreeElements } from '@react-three/fiber';
import type { ProdottoId } from '../data/presentationConfig';
import { COLORI } from './theme';

type GroupProps = Omit<ThreeElements['group'], 'children'>;

const gearGeometry = (R: number, teeth: number, depth: number, hole: number): THREE.ExtrudeGeometry => {
  const shape = new THREE.Shape();
  const root = R * 0.84;
  const steps = teeth * 4;
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const r = i % 4 === 1 || i % 4 === 2 ? R : root;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  const h = new THREE.Path();
  h.absarc(0, 0, hole, 0, Math.PI * 2, true);
  shape.holes.push(h);
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.025, bevelSegments: 2, curveSegments: 24 });
  g.translate(0, 0, -depth / 2);
  return g;
};

/** Coppia di ingranaggi su un albero: «si apre» separandosi lungo z. */
const Ingranaggio = ({ spin, explode, accento }: { spin: number; explode: number; accento: string }) => {
  const big = useMemo(() => gearGeometry(1.1, 18, 0.32, 0.22), []);
  const small = useMemo(() => gearGeometry(0.62, 10, 0.32, 0.14), []);
  useEffect(() => () => [big, small].forEach((g) => g.dispose()), [big, small]);
  return (
    <group>
      <mesh geometry={big} rotation={[0, 0, spin]} position={[0, 0, -explode * 0.7]}>
        <meshStandardMaterial color={COLORI.metallo} metalness={0.55} roughness={0.3} />
      </mesh>
      <mesh geometry={small} rotation={[0, 0, -spin * (18 / 10) + 0.17]} position={[1.6, 0.35, explode * 0.7]}>
        <meshStandardMaterial color={accento} metalness={0.2} roughness={0.4} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.2, 0.2, 0.6 + explode * 1.6, 24]} />
        <meshStandardMaterial color={COLORI.grafite} metalness={0.5} roughness={0.35} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[1.6, 0.35, 0]}>
        <cylinderGeometry args={[0.13, 0.13, 0.6 + explode * 1.6, 20]} />
        <meshStandardMaterial color={COLORI.grafite} metalness={0.5} roughness={0.35} />
      </mesh>
    </group>
  );
};

const Anello = ({ spin, explode }: { spin: number; explode: number }) => (
  <group rotation={[0.25, spin, 0]}>
    <mesh>
      <torusGeometry args={[0.85, 0.17, 32, 96]} />
      <meshStandardMaterial color={COLORI.oro} metalness={0.85} roughness={0.22} />
    </mesh>
    <mesh position={[0, 1.05 + explode * 0.5, 0]} rotation={[0, spin * 0.5, 0]}>
      <octahedronGeometry args={[0.3, 0]} />
      <meshStandardMaterial color="#DDE6FF" metalness={0.1} roughness={0.05} flatShading />
    </mesh>
    <mesh position={[0, 0.92 + explode * 0.25, 0]}>
      <cylinderGeometry args={[0.12, 0.2, 0.16, 6]} />
      <meshStandardMaterial color={COLORI.oro} metalness={0.85} roughness={0.22} />
    </mesh>
  </group>
);

const PROFILO_TAZZA: [number, number][] = [
  [0, 0],
  [0.42, 0],
  [0.48, 0.06],
  [0.62, 0.5],
  [0.7, 0.95],
  [0.66, 0.95],
  [0.58, 0.52],
  [0.42, 0.1],
  [0, 0.1],
];

const Tazza = ({ spin, explode, accento }: { spin: number; explode: number; accento: string }) => {
  const body = useMemo(() => new THREE.LatheGeometry(PROFILO_TAZZA.map(([x, y]) => new THREE.Vector2(x, y)), 64), []);
  useEffect(() => () => body.dispose(), [body]);
  return (
    <group rotation={[0.18, spin, 0]} position={[0, -0.45, 0]}>
      <mesh position={[0, explode * 0.6, 0]}>
        <primitive object={body} attach="geometry" />
        <meshStandardMaterial color={COLORI.ceramica} roughness={0.32} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0.66, 0.5 + explode * 0.6, 0]} rotation={[0, 0, -0.2]}>
        <torusGeometry args={[0.2, 0.05, 16, 32, Math.PI * 1.4]} />
        <meshStandardMaterial color={COLORI.ceramica} roughness={0.32} />
      </mesh>
      <mesh position={[0, 0.86 + explode * 0.6, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.675, 0.025, 12, 64]} />
        <meshStandardMaterial color={accento} roughness={0.4} />
      </mesh>
      <mesh position={[0, -0.04, 0]}>
        <cylinderGeometry args={[1.05, 0.9, 0.08, 64]} />
        <meshStandardMaterial color={COLORI.ceramica} roughness={0.32} />
      </mesh>
    </group>
  );
};

export type ProductProps = GroupProps & {
  kind: ProdottoId;
  spin?: number;
  explode?: number;
  /** Colore del dettaglio (ingranaggio piccolo, filo della tazza): arancio firma se non si dice altro. */
  accento?: string;
};

export const Product = ({ kind, spin = 0, explode = 0, accento = COLORI.firma, ...group }: ProductProps) => (
  <group {...group}>
    {kind === 'ingranaggio' && <Ingranaggio spin={spin} explode={explode} accento={accento} />}
    {kind === 'anello' && <Anello spin={spin} explode={explode} />}
    {kind === 'tazza' && <Tazza spin={spin} explode={explode} accento={accento} />}
  </group>
);
