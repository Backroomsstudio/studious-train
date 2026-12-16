import '@fontsource/unbounded/800.css';
import '@fontsource/instrument-sans/500.css';
import '@fontsource/instrument-sans/700.css';
import '@fontsource/ibm-plex-mono/500.css';
import '@fontsource/caveat/700.css';
import { PESI_DA_CARICARE } from './theme';

/** Carica i font della pagina: i testi 3D si disegnano su canvas e devono averli già pronti. */
export const loadFonts = async (): Promise<void> => {
  await Promise.all(PESI_DA_CARICARE.map((f) => document.fonts.load(`${f.weight} 64px "${f.family}"`, 'AÀaè0123')));
  await document.fonts.ready;
};
