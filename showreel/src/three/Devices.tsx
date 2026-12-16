import { useEffect, useMemo, type ReactNode } from 'react';
import { RoundedBox } from '@react-three/drei';
import type { ThreeElements } from '@react-three/fiber';
import type { Texture } from 'three';
import { getTexture } from './preload';
import { COLORI } from './theme';

type GroupProps = Omit<ThreeElements['group'], 'children'>;

export type ScreenProps = GroupProps & {
  /** Immagine precaricata… */
  src?: string;
  /** …oppure una texture già pronta (un fotogramma video), usata così com'è: un video non si può clonare. */
  texture?: Texture | null;
  w: number;
  h: number;
  /** Per immagini più alte dello schermo: 0 = in alto, 1 = in fondo. */
  scroll?: number;
  opacity?: number;
};

/** Larghezza/altezza di un'immagine o di un fotogramma video. */
const proporzioni = (image: unknown): number => {
  const img = image as { width?: number; height?: number; videoWidth?: number; videoHeight?: number };
  const w = img.videoWidth || img.width || 1;
  const h = img.videoHeight || img.height || 1;
  return w / h;
};

/** Immagine reale ritagliata a riempire lo schermo (in alto per gli screenshot lunghi). */
export const Screen = ({ src, texture, w, h, scroll = 0, opacity = 1, ...group }: ScreenProps) => {
  const immagine = src ? getTexture(src) : undefined;
  // Le immagini precaricate sono condivise: ogni schermo ne usa una copia e la libera.
  const copia = useMemo(() => (texture ? undefined : immagine?.clone()), [texture, immagine]);
  useEffect(() => () => copia?.dispose(), [copia]);
  const tex = texture ?? copia;
  if (!tex) return null;
  const imgAspect = proporzioni(tex.image);
  const target = w / h;
  if (imgAspect < target) {
    tex.repeat.set(1, imgAspect / target);
    tex.offset.set(0, (1 - tex.repeat.y) * (1 - scroll));
  } else {
    tex.repeat.set(target / imgAspect, 1);
    tex.offset.set((1 - tex.repeat.x) / 2, 0);
  }
  return (
    <group {...group}>
      <mesh>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={tex} toneMapped={false} transparent={opacity < 1} opacity={opacity} />
      </mesh>
    </group>
  );
};

type DeviceProps = GroupProps & { src?: string; scroll?: number; children?: ReactNode; color?: string };

const Body = ({ w, h, r, color }: { w: number; h: number; r: number; color: string }) => (
  <RoundedBox args={[w, h, 0.16]} radius={r} smoothness={5}>
    <meshStandardMaterial color={color} roughness={0.35} metalness={0.1} />
  </RoundedBox>
);

export const PHONE = { w: 2.15, h: 4.45, bordo: 0.09 };

export const Phone = ({ src, scroll, children, color = COLORI.nero, ...group }: DeviceProps) => {
  const sw = PHONE.w - PHONE.bordo * 2;
  const sh = PHONE.h - PHONE.bordo * 2;
  return (
    <group {...group}>
      <Body w={PHONE.w} h={PHONE.h} r={0.3} color={color} />
      <group position={[0, 0, 0.082]}>
        {src ? <Screen src={src} w={sw} h={sh} scroll={scroll} /> : null}
        <group position={[0, 0, 0.004]}>{children}</group>
        <mesh position={[0, sh / 2 - 0.13, 0.006]}>
          <planeGeometry args={[0.55, 0.13]} />
          <meshBasicMaterial color={COLORI.nero} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
};

export const TABLET = { w: 5.6, h: 3.9, bordo: 0.14 };

export const Tablet = ({ src, scroll, children, color = COLORI.nero, ...group }: DeviceProps) => (
  <group {...group}>
    <Body w={TABLET.w} h={TABLET.h} r={0.26} color={color} />
    <group position={[0, 0, 0.082]}>
      {src ? <Screen src={src} w={TABLET.w - TABLET.bordo * 2} h={TABLET.h - TABLET.bordo * 2} scroll={scroll} /> : null}
      <group position={[0, 0, 0.004]}>{children}</group>
    </group>
  </group>
);

export type BrowserProps = DeviceProps & { w: number; h: number };

/** Finestra del browser: barra in alto con tre puntini, contenuto sotto. */
export const Browser = ({ w, h, src, scroll, children, ...group }: BrowserProps) => {
  const bar = 0.38;
  return (
    <group {...group}>
      <RoundedBox args={[w, h, 0.1]} radius={0.12} smoothness={4}>
        <meshStandardMaterial color={COLORI.bianco} roughness={0.6} />
      </RoundedBox>
      <group position={[0, 0, 0.052]}>
        <mesh position={[0, h / 2 - bar / 2 - 0.02, 0]}>
          <planeGeometry args={[w - 0.08, bar]} />
          <meshBasicMaterial color="#E4E4E0" toneMapped={false} />
        </mesh>
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[-w / 2 + 0.3 + i * 0.22, h / 2 - bar / 2 - 0.02, 0.002]}>
            <circleGeometry args={[0.06, 20]} />
            <meshBasicMaterial color={i === 0 ? COLORI.firma : COLORI.grigio} toneMapped={false} />
          </mesh>
        ))}
        <group position={[0, -bar / 2, 0.002]}>
          {src ? <Screen src={src} w={w - 0.08} h={h - bar - 0.1} scroll={scroll} /> : null}
          {children}
        </group>
      </group>
    </group>
  );
};
