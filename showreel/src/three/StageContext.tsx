import { createContext, useContext } from 'react';
import type { PresentationConfig, SettoreScelta } from '../data/presentationConfig';
import type { Beat, Timeline } from '../core/types';

export type StageState = {
  /** Tempo globale in secondi. */
  t: number;
  tl: Timeline;
  settore: SettoreScelta;
  config: PresentationConfig;
  aspect: number;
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
