import { keysIn, SEGNAPOSTI, type PresentationConfig } from '../data/presentationConfig';
import { clientFacingTexts } from './copyRules';
import type { BeatSpec } from './types';

export type Issue = { campo: string; descrizione: string; dove: string[] };

export type Readiness = { bloccanti: Issue[]; ipotesi: Issue[] };

/** Cosa manca prima del render finale (bloccanti) e cosa è dato per vero ma da confermare (ipotesi). */
export const readiness = (c: PresentationConfig, storyboard: readonly BeatSpec[]): Readiness => {
  const mancanti = new Map<string, Issue>();
  for (const t of clientFacingTexts(c, storyboard)) {
    for (const key of keysIn(t.testo)) {
      const s = SEGNAPOSTI[key];
      const v = s ? s.valore(c) : null;
      if (v !== null && v !== undefined) continue;
      const issue = mancanti.get(key) ?? {
        campo: key,
        descrizione: s ? s.descrizione : `Chiave sconosciuta {${key}}`,
        dove: [],
      };
      mancanti.set(key, { ...issue, dove: [...issue.dove, t.dove] });
    }
  }
  const ipotesi = c.ipotesi
    .filter((i) => !i.confermata)
    .map((i): Issue => ({ campo: i.id, descrizione: i.testo, dove: ['ipotesi'] }));
  return { bloccanti: [...mancanti.values()], ipotesi };
};
