import type { Storia } from '../core/clips';

/**
 * Risorse incorporate nella pagina come data URL. Aperta da file:// (lo ZIP), una pagina non può
 * usare immagini o video di altri file come texture 3D; incorporate, sì.
 * Le storie complete restano file a parte (./storie/): la galleria le mostra in un video normale.
 */
const INCORPORATI = import.meta.glob<string>(
  [
    '../../public/assets/img/*.webp',
    '../../public/assets/dirette/*.jpg',
    '../../public/shots/*.jpg',
    '../../public/assets/storie/*.jpg',
    '../../public/assets/storie/*-breve.mp4',
  ],
  { eager: true, query: '?inline', import: 'default' },
);

const chiave = (path: string): string => `../../public/${path}`;

/** Percorso del config → data URL. Errore chiaro se la risorsa non c'è. */
export const resolveIncorporato = (path: string): string => {
  const url = INCORPORATI[chiave(path)];
  if (!url) throw new Error(`Risorsa non incorporata: ${path}. Hai lanciato \`npm run assets\`?`);
  return url;
};

/** Il tratto breve per il telefono 3D, se c'è. */
export const breveDi = (file: string): string | undefined => INCORPORATI[chiave(file.replace(/\.mp4$/, '-breve.mp4'))];

export const posterDi = (s: Storia): string | undefined => INCORPORATI[chiave(s.poster)];

/** La storia completa: in sviluppo dal progetto, nello ZIP dalla cartella storie accanto alla pagina. */
export const videoCompleto = (s: Storia): string => (import.meta.env.DEV ? `/public/${s.file}` : `./storie/${s.id}.mp4`);
