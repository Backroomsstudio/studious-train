import { COLORI } from '../three/theme';

/** Gli unici due colori delle scritte del reel. */
export const TINTE_SCRITTE = { bianco: COLORI.bianco, oro: COLORI.oro } as const;
export type Tinta = keyof typeof TINTE_SCRITTE;

/**
 * I colori veri delle luci nel tour 3D del sito: sono contenuto (le luci che il cliente sceglie),
 * non grafica del reel, e restano com'erano. Le scritte accanto sono comunque bianche.
 */
export const LUCI_DEL_SITO = { rosso: '#FF2A2A', viola: '#8B3DFF', blu: '#2F6BFF', biancoCaldo: '#FFD9A0' } as const;
