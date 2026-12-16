import { useMemo } from 'react';
import * as THREE from 'three';
import type { ThreeElements } from '@react-three/fiber';
import { appear } from '../three/anim';
import { Txt } from '../three/Txt';
import { COLORI } from '../three/theme';

type GroupProps = Omit<ThreeElements['group'], 'children'>;

/** Colonna dei testi a sinistra di ogni pagina. */
export const COL_X = -6.2;
export const TOP_Y = 4.4;

export type HeaderProps = GroupProps & {
  lt: number;
  numero?: string;
  titolo: string;
  testo?: string;
  t0?: number;
  /** Distanza del testo sotto al titolo. */
  testoY?: number;
};

/** Numero, titolo e testo di una pagina, nella colonna di sinistra. */
export const Header = ({ lt, numero, titolo, testo, t0 = 0, testoY = -2.35, ...group }: HeaderProps) => {
  const kTitolo = appear(lt, t0 + 0.15, 0.7);
  return (
    <group position={[COL_X, TOP_Y, 0]} {...group}>
      {numero && <Txt text={numero} font="mono" size={0.22} color={COLORI.firma} opacity={appear(lt, t0)} />}
      <Txt
        text={titolo}
        font="display"
        size={0.5}
        maxWidth={4.9}
        maxLines={3}
        minSize={0.36}
        lineHeight={1.12}
        position={[0, (numero ? -0.42 : 0) - (1 - kTitolo) * 0.3, 0]}
        opacity={kTitolo}
      />
      {testo && (
        <Txt
          text={testo}
          font="body"
          size={0.28}
          maxWidth={4.6}
          maxLines={3}
          color={COLORI.grafite}
          position={[0, testoY, 0]}
          opacity={appear(lt, t0 + 0.9, 0.7)}
        />
      )}
    </group>
  );
};

const starShape = (): THREE.Shape => {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 1 : 0.45;
    const a = Math.PI / 2 + (i * Math.PI) / 5;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  return s;
};

/** Fila di cinque stelle del colore firma che compaiono una dopo l'altra. */
export const Stars = ({ lt, t0 = 0, size = 0.16, ...group }: GroupProps & { lt: number; t0?: number; size?: number }) => {
  const geo = useMemo(() => new THREE.ShapeGeometry(starShape()), []);
  return (
    <group {...group}>
      {[0, 1, 2, 3, 4].map((i) => {
        const k = appear(lt, t0 + i * 0.08, 0.4);
        return (
          <mesh key={i} geometry={geo} position={[size + i * size * 2.3, 0, 0]} scale={[size * k, size * k, 1]}>
            <meshBasicMaterial color={COLORI.firma} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Movimento lento e continuo, utile per gli oggetti fermi durante le pause della presentazione. */
export const float = (t: number, phase = 0, amp = 0.06): number => Math.sin(t * 1.3 + phase) * amp;
