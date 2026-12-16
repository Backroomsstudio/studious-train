import * as THREE from 'three';
import { config } from '../data/presentationConfig';
import { loadFonts } from './fonts';

export type Resolve = (path: string) => string;

const cache = new Map<string, THREE.Texture>();

/** Tutte le immagini usate dalle scene. */
export const IMMAGINI: readonly string[] = [
  ...config.media.fotoStudio,
  ...Object.values(config.media.schermate),
  ...config.media.dirette,
];

/** Carica un'immagine nella cache condivisa (la leggono `Screen` e `getTexture`). */
export const loadImage = (path: string, resolve: Resolve): Promise<void> =>
  new Promise((ok, fail) => {
    new THREE.TextureLoader().load(
      resolve(path),
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 8;
        cache.set(path, tex);
        ok();
      },
      undefined,
      () => fail(new Error(`Immagine non trovata: ${path}. Hai lanciato \`npm run assets\`?`)),
    );
  });

/** Poster delle storie: possono mancare (video non ancora messi in media/storie), allora lo schermo resta pieno. */
export const POSTER: readonly string[] = config.media.storie.map((s) => s.poster);

let pronto: Promise<void> | null = null;

/** Font e immagini, una volta sola per pagina: dopo, le scene li leggono senza attese. */
export const preloadAll = (resolve: Resolve): Promise<void> => {
  pronto ??= Promise.all([
    loadFonts(),
    ...IMMAGINI.map((p) => loadImage(p, resolve)),
    ...POSTER.map((p) => loadImage(p, resolve).catch(() => undefined)),
  ]).then(() => undefined);
  return pronto;
};

export const getTexture = (path: string): THREE.Texture | undefined => cache.get(path);
