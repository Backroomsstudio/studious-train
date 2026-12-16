import type { ReactNode } from 'react';
import type { ThreeElements } from '@react-three/fiber';
import { clipTime } from '../../core/clips';
import { PHONE, Phone, Screen } from '../../three/Devices';
import { getTexture } from '../../three/preload';
import type { ClipHook } from '../../three/StageContext';
import { TONI_REEL } from '../../three/theme';
import type { Tinta } from '../tinte';
import { Scritta } from './scritte';

type GroupProps = Omit<ThreeElements['group'], 'children'>;

/** Quello che ogni scena riceve: tempo globale, tempo della sezione, momento della sezione e suo tempo locale. */
export type ScenaProps = {
  t: number;
  /** Secondi dall'inizio della sezione. */
  lt: number;
  /** Momento della sezione, da 0. */
  m: number;
  /** Secondi dall'inizio del momento (0..2). */
  ml: number;
  useClip: ClipHook;
};

/**
 * Zona del contenuto nel 9:16 (camera a z 10, fov 40: 4,1 × 7,28 unità visibili).
 * Sopra c'è la barra dei momenti, sotto i sottotitoli e poi l'interfaccia di Instagram.
 */
export const CENTRO = 0.85;
export const ALTO = 2.75;
export const BASSO = -1.05;
export const LARGO = 3.6;

export const SCHERMO = { w: PHONE.w - PHONE.bordo * 2, h: PHONE.h - PHONE.bordo * 2 };

/** Un'immagine del reel se c'è, altrimenti uno schermo scuro (riprese non fatte). */
export const Immagine = ({ src, w, h, scroll = 0 }: { src: string; w: number; h: number; scroll?: number }) =>
  getTexture(src) ? (
    <Screen src={src} w={w} h={h} scroll={scroll} />
  ) : (
    <mesh>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial color="#121218" toneMapped={false} />
    </mesh>
  );

/** Fotogramma esatto di una clip; senza poster la clip non si chiede (render senza riprese). */
export const Clip = ({ file, poster, tempo, useClip, w = SCHERMO.w, h = SCHERMO.h }: { file: string; poster: string; tempo: number; useClip: ClipHook; w?: number; h?: number }) => {
  const presente = Boolean(getTexture(poster));
  const frame = useClip(presente ? file : null, tempo);
  if (frame) return <Screen texture={frame} w={w} h={h} />;
  return <Immagine src={poster} w={w} h={h} />;
};

/** Storia Instagram vera dentro un telefono, dal suo secondo `da` in avanti. */
export const StoriaClip = ({ storia, lt, useClip }: { storia: { file: string; poster: string; da: number; durata: number }; lt: number; useClip: ClipHook }) => (
  <Clip file={storia.file} poster={storia.poster} tempo={clipTime(lt, storia.da, storia.durata)} useClip={useClip} />
);

/** Telefono con un alone dorato dietro: sul fondo scuro si stacca e prende il bagliore. */
export const Telefono = ({ alone = TONI_REEL.ambra, luce = 0.45, children, ...group }: GroupProps & { alone?: string; luce?: number; children?: ReactNode }) => (
  <group {...group}>
    <mesh position={[0, 0, -0.12]}>
      <planeGeometry args={[PHONE.w + 0.12, PHONE.h + 0.12]} />
      <meshBasicMaterial color={alone} transparent opacity={luce} toneMapped={false} />
    </mesh>
    <Phone color="#141418">{children}</Phone>
  </group>
);

/** Etichetta in alto nella zona del contenuto: dice di cosa si parla. */
export const Etichetta = ({ testo, k = 1, tinta = 'oro', y = ALTO }: { testo: string; k?: number; tinta?: Tinta; y?: number }) =>
  k <= 0.001 ? null : (
    <Scritta text={testo} size={0.15} font="mono" tinta={tinta} align="center" anchorY="middle" tracking={0.18} uppercase opacity={k} position={[0, y + (1 - k) * 0.2, 0.5]} />
  );

/** Leggero galleggiare, diverso per ogni oggetto. */
export const galleggia = (t: number, fase: number, ampiezza = 0.05): number => Math.sin(t * 1.6 + fase) * ampiezza;
