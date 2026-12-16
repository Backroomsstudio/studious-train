import { config, type ProdottoId, type ServizioId, type SettoreId, type SettoreScelta } from '../data/presentationConfig';

const SCELTE: readonly SettoreScelta[] = ['meccanica', 'oreficeria', 'ospitalita', 'misto'];

/** Settore da un parametro esterno (URL, props). Valori sconosciuti o vuoti → «misto». */
export const resolveSector = (id: string | null | undefined): SettoreScelta => {
  const v = (id ?? '').trim().toLowerCase();
  return (SCELTE as readonly string[]).includes(v) ? (v as SettoreScelta) : 'misto';
};

/** Settore che fornisce l'esempio di un servizio. */
export const sourceSector = (scelta: SettoreScelta, servizio: ServizioId): SettoreId =>
  scelta === 'misto' ? config.misto[servizio] : scelta;

export const examplesFor = (scelta: SettoreScelta, servizio: ServizioId): string =>
  config.settori[sourceSector(scelta, servizio)].esempi[servizio];

export const productFor = (scelta: SettoreScelta, servizio: ServizioId): ProdottoId =>
  config.settori[sourceSector(scelta, servizio)].prodotto;
