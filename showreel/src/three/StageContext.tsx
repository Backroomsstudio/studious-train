import { createContext, useContext } from 'react';
import type { Texture } from 'three';
import type { PresentationConfig, SettoreScelta } from '../data/presentationConfig';
import type { Beat, Timeline } from '../core/types';

/**
 * Hook dato dall'host (video o presentazione): la texture del video `src` al secondo `time`,
 * oppure null finché non è pronta (allora si vede il poster). Con `src` null non chiede niente.
 */
export type ClipHook = (src: string | null, time: number) => Texture | null;

/** Per gli host senza video: si vedono sempre i poster. */
export const soloPoster: ClipHook = () => null;

export type StageState = {
  /** Tempo globale in secondi. */
  t: number;
  tl: Timeline;
  settore: SettoreScelta;
  config: PresentationConfig;
  aspect: number;
  useClip: ClipHook;
  /** Secondi di pausa a fine pagina nella presentazione: la camera respira appena. Assente nel video. */
  respiro?: number;
};

const StageContext = createContext<StageState | null>(null);

export const StageProvider = StageContext.Provider;

export const useStage = (): StageState => {
  const s = useContext(StageContext);
  if (!s) throw new Error('useStage fuori da StageProvider');
  return s;
};

/** Tempi di una pagina: `lt` sono i secondi dall'inizio della pagina, `bt(id)` dall'inizio di una sua battuta. */
export const usePage = (pagina: string) => {
  const s = useStage();
  const beats: Beat[] = s.tl.beats.filter((b) => b.pagina === pagina);
  const inizio = beats.length ? beats[0].inizio : 0;
  const bt = (id: string): number => {
    const b = beats.find((x) => x.id === id);
    return b ? s.t - b.inizio : s.t - inizio;
  };
  return { ...s, lt: s.t - inizio, bt, beats };
};
