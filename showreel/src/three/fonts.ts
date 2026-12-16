// Solo il sottoinsieme latino (accenti italiani, «», €, ·): la presentazione li incorpora tutti nel file.
import '@fontsource/unbounded/latin-800.css';
import '@fontsource/instrument-sans/latin-500.css';
import '@fontsource/instrument-sans/latin-700.css';
import '@fontsource/ibm-plex-mono/latin-500.css';
import '@fontsource/caveat/latin-700.css';
import { PESI_DA_CARICARE } from './theme';

/** Carica i font della pagina: i testi 3D si disegnano su canvas e devono averli già pronti. */
export const loadFonts = async (): Promise<void> => {
  await Promise.all(PESI_DA_CARICARE.map((f) => document.fonts.load(`${f.weight} 64px "${f.family}"`, 'AÀaè0123')));
  await document.fonts.ready;
};
