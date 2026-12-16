import opentype from 'opentype.js';
import * as THREE from 'three';
import { comandiInForme, type Comando } from '../glifi';

/** Font in binario per il testo estruso: copiato da `npm run assets`. */
export const FONT_3D = 'assets/fonts/unbounded-800.woff';

let font: opentype.Font | null = null;

export const caricaFont3d = async (url: string): Promise<void> => {
  const risposta = await fetch(url);
  if (!risposta.ok) throw new Error(`Font 3D non trovato (${url}): lancia \`npm run assets\`.`);
  font = opentype.parse(await risposta.arrayBuffer());
};

/** Forme di un testo su una riga, alte 1 unità per em, con la y in su. */
export const formeTesto = (testo: string): THREE.Shape[] => {
  if (!font) throw new Error('Font 3D non caricato: chiama prima caricaFont3d');
  return font.getPaths(testo, 0, 0, 1).flatMap((p) => comandiInForme(p.commands as Comando[]));
};
