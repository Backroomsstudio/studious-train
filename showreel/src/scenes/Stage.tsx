import type { ComponentType } from 'react';
import { pageIndex, stationX } from '../core/camera';
import { stationsOf } from '../core/stations';
import type { PaginaId } from '../data/storyboard';
import { useStage } from '../three/StageContext';
import { CameraRig, World } from '../three/World';
import { Automazioni, Dirette, Prenotazioni } from './Prove';
import { Contatti, Processo, Valore } from './Chiusura';
import { Identita, Studio } from './Intro';
import { Presentazioni, Siti3D, Storie, SuMisura } from './Servizi';

export const SCENE: Record<PaginaId, ComponentType> = {
  'chi-sono': Identita,
  studio: Studio,
  prenotazioni: Prenotazioni,
  automazioni: Automazioni,
  dirette: Dirette,
  'siti-3d': Siti3D,
  storie: Storie,
  presentazioni: Presentazioni,
  'su-misura': SuMisura,
  valore: Valore,
  processo: Processo,
  contatti: Contatti,
};

/** Secondi prima e dopo una pagina in cui resta disegnata (copre i passaggi di camera). */
const MARGINE = 2.2;

/** Mondo, camera e solo le pagine vicine al tempo corrente. */
export const Stage = () => {
  const { t, tl } = useStage();
  const vicine = stationsOf(tl).filter((s) => t >= s.inizio - MARGINE && t <= s.fine + MARGINE);
  return (
    <>
      <World />
      <CameraRig />
      {vicine.map((s) => {
        const Scene = SCENE[s.pagina as PaginaId];
        return (
          <group key={s.pagina} position={[stationX(pageIndex(s.pagina)), 0, 0]}>
            <Scene />
          </group>
        );
      })}
    </>
  );
};
