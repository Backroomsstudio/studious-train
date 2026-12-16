import type { PresentationConfig } from '../data/presentationConfig';
import type { BeatSpec } from './types';

export type TestoCliente = { dove: string; testo: string; titolo: boolean };

/** Nomi di programmi e strumenti che non devono comparire nei materiali per il cliente. */
const STRUMENTI_CASE_INSENSITIVE =
  /\b(claude|anthropic|chatgpt|openai|gpt|midjourney|higgsfield|remotion|three(\.js)?|react|vite|stripe|netlify|intelligenza artificiale)\b/i;
/** Sigle maiuscole: «ai» minuscolo è una preposizione italiana. */
const STRUMENTI_SIGLE = /\b(AI|IA)\b/;
const TRATTINO_LUNGO = /—|\s–\s/;
const NON_MA = /\bnon\b[^.!?]*\bma\b/i;

export const copyViolations = (text: string, opts: { titolo?: boolean } = {}): string[] => {
  const problemi: string[] = [];
  if (TRATTINO_LUNGO.test(text)) problemi.push(`trattino lungo in «${text}»`);
  if (NON_MA.test(text)) problemi.push(`costruzione «non … ma …» in «${text}»`);
  if (opts.titolo && text.includes(':')) problemi.push(`due punti in un titolo: «${text}»`);
  const strumento = text.match(STRUMENTI_CASE_INSENSITIVE) ?? text.match(STRUMENTI_SIGLE);
  if (strumento) problemi.push(`nome di strumento «${strumento[0]}» in «${text}»`);
  return problemi;
};

const raccogli = (valore: unknown, percorso: string, titolo: boolean, out: TestoCliente[]): void => {
  if (typeof valore === 'string') {
    out.push({ dove: percorso, testo: valore, titolo });
    return;
  }
  if (Array.isArray(valore)) {
    valore.forEach((v, i) => raccogli(v, `${percorso}[${i}]`, titolo, out));
    return;
  }
  if (valore && typeof valore === 'object') {
    for (const [k, v] of Object.entries(valore)) {
      raccogli(v, `${percorso}.${k}`, titolo || k === 'titolo' || k === 'nome', out);
    }
  }
};

/** Tutti i testi che il cliente legge o ascolta: testi a schermo, esempi di settore, voce. */
export const clientFacingTexts = (c: PresentationConfig, storyboard: readonly BeatSpec[]): TestoCliente[] => {
  const out: TestoCliente[] = [];
  raccogli(c.testi, 'testi', false, out);
  raccogli(c.settori, 'settori', false, out);
  storyboard.forEach((b) => out.push({ dove: `voce.${b.id}`, testo: b.voce, titolo: false }));
  return out;
};
