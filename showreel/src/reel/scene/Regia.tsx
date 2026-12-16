import { useLayoutEffect, type ComponentType } from 'react';
import { useThree } from '@react-three/fiber';
import type * as THREE from 'three';
import { Particelle } from '../../three/reel/Particelle';
import { Scie } from '../../three/reel/Scie';
import { Sfondo } from '../../three/reel/Sfondo';
import { Luci } from '../../three/reel/Oggetti';
import type { ClipHook } from '../../three/StageContext';
import { TONI_REEL } from '../../three/theme';
import { DURATA_MOMENTO, type SezioneId } from '../reel';
import { inquadratura } from '../regia';
import { colpo, momentoA, sezioneA } from '../tempo';
import { Apertura } from './Apertura';
import { Chiusura } from './Chiusura';
import type { ScenaProps } from './comune';
import { Dirette } from './Dirette';
import { Lead } from './Lead';
import { PerTe } from './PerTe';
import { Prenota } from './Prenota';
import { Risultati } from './Risultati';
import { Sito } from './Sito';
import { Storie } from './Storie';

const SCENE: Record<SezioneId, ComponentType<ScenaProps>> = {
  apertura: Apertura,
  sito: Sito,
  prenota: Prenota,
  storie: Storie,
  risultati: Risultati,
  lead: Lead,
  dirette: Dirette,
  perte: PerTe,
  chiusura: Chiusura,
};

/** I due colori del fondo in ogni sezione: sempre oro e blu notte, con l'oro che cambia tono. */
const TINTE: Record<SezioneId, [string, string]> = {
  apertura: [TONI_REEL.oro, TONI_REEL.notte],
  sito: [TONI_REEL.ambra, TONI_REEL.notte],
  prenota: [TONI_REEL.oroChiaro, TONI_REEL.notte],
  storie: [TONI_REEL.ambra, TONI_REEL.notte],
  risultati: [TONI_REEL.oro, TONI_REEL.ambra],
  lead: [TONI_REEL.oro, TONI_REEL.notte],
  dirette: [TONI_REEL.ambra, TONI_REEL.notte],
  perte: [TONI_REEL.oroChiaro, TONI_REEL.notte],
  chiusura: [TONI_REEL.oro, TONI_REEL.notte],
};

/** Momenti in cui il tunnel di luce corre forte (indici da 0 nella scaletta). */
const TUNNEL = new Set([1, 2, 3, 10, 14, 22, 25, 28]);

/** Muove la camera secondo la mossa del momento (vedi src/reel/regia.ts). */
const Camera = ({ t }: { t: number }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    const c = inquadratura(t);
    camera.position.set(c.x, c.y, c.z);
    camera.lookAt(0, 0, 0);
    camera.rotateZ(c.roll);
    camera.updateProjectionMatrix();
  }, [t, camera]);
  return null;
};

/** Tutto quello che sta nella scena 3D a `t`: camera, fondo, luci e la scena della sezione. */
export const Regia = ({ t, aspect, useClip }: { t: number; aspect: number; useClip: ClipHook }) => {
  const s = sezioneA(t);
  const { indice, lt } = momentoA(t);
  const k = colpo(t);
  const Scena = SCENE[s.id];
  const [a, b] = TINTE[s.id];
  const tunnel = TUNNEL.has(indice) ? Math.max(0.35, 1 - lt / DURATA_MOMENTO) : 0.15 + k * 0.6;
  return (
    <>
      <Camera t={t} />
      <Sfondo t={t} colpo={k} aspect={aspect} a={a} b={b} luce={0.9} />
      <Particelle t={t} colpo={k} quante={1100} />
      <Scie t={t} forza={tunnel} />
      <Luci />
      <Scena t={t} lt={s.lt} m={s.momento} ml={s.lt - s.momento * DURATA_MOMENTO} useClip={useClip} />
    </>
  );
};
