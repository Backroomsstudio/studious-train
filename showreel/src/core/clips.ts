/** Storie video reali mostrate dentro i telefoni 3D. */
export type Storia = {
  id: string;
  titolo: string;
  /** Video convertito da `npm run assets` (720×1280). */
  file: string;
  /** Fotogramma fisso a `da` secondi: si vede finché il video non è pronto, o se manca. */
  poster: string;
  /** Secondo da cui parte il tratto mostrato nel video. */
  da: number;
  /** Durata totale del video, in secondi. */
  durata: number;
};

const FPS_CLIP = 30;

/**
 * Secondo della clip da mostrare a `lt` secondi dall'inizio della pagina.
 * Parte da `da`, avanza col tempo e, arrivata in fondo, riparte da `da`.
 * Arrotondato ai fotogrammi della clip, così lo stesso istante chiede sempre lo stesso fotogramma.
 */
export const clipTime = (lt: number, da: number, durata: number): number => {
  const ultimo = Math.max(0, durata - 1 / FPS_CLIP);
  const inizio = Math.min(Math.max(0, da), ultimo);
  const giro = Math.max(1 / FPS_CLIP, durata - inizio);
  const avanti = Math.max(0, lt) % giro;
  return Math.min(ultimo, Math.round((inizio + avanti) * FPS_CLIP) / FPS_CLIP);
};

/** Le storie scelte per il video, nell'ordine di `storieInVideo` (sinistra, centro, destra). */
export const storieInVideo = (media: { storie: readonly Storia[]; storieInVideo: readonly string[] }): Storia[] =>
  media.storieInVideo.map((id) => {
    const s = media.storie.find((x) => x.id === id);
    if (!s) throw new Error(`Storia non trovata: ${id}`);
    return s;
  });
