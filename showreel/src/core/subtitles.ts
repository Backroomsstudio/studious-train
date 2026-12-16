import type { Timeline } from './types';

export type Cue = { inizio: number; fine: number; testo: string };

/** Pausa a fine battuta senza sottotitolo, perché le righe non si incollino tra una battuta e l'altra. */
const RESPIRO = 0.15;
const FINE_FRASE = /[.!?]$/;
/** Una frase finita va a capo solo se la riga non è troppo corta. */
const MIN_RIGA_FRASE = 12;

const wrap = (words: readonly string[], width: number): string[] => {
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (line && next.length > width) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
};

/** Frasi: a capo dopo un punto, se la frase non è troppo corta. */
const sentences = (text: string): string[][] => {
  const out: string[][] = [];
  let current: string[] = [];
  for (const word of text.split(/\s+/).filter(Boolean)) {
    current.push(word);
    if (FINE_FRASE.test(word) && current.join(' ').length >= MIN_RIGA_FRASE) {
      out.push(current);
      current = [];
    }
  }
  if (current.length) out.push(current);
  return out;
};

/** Margine oltre la lunghezza media, perché le righe bilanciate non si spezzino in più del necessario. */
const MARGINE_BILANCIATO = 6;

/** Divide una frase in righe brevi e bilanciate: mai a metà parola, a capo dopo un punto. */
export const splitCaption = (text: string, maxChars = 42): string[] =>
  sentences(text).flatMap((words) => {
    const greedy = wrap(words, maxChars);
    if (greedy.length < 2) return greedy;
    const media = Math.ceil(words.join(' ').length / greedy.length);
    const balanced = wrap(words, Math.min(maxChars, media + MARGINE_BILANCIATO));
    return balanced.length === greedy.length ? balanced : greedy;
  });

/** Righe di sottotitolo per ogni battuta, temporizzate in proporzione ai caratteri. */
export const cuesFor = (tl: Timeline, fillFn: (s: string) => string, maxChars = 42): Cue[] =>
  tl.beats.flatMap((b) => {
    const lines = splitCaption(fillFn(b.voce), maxChars);
    const totale = lines.reduce((n, l) => n + l.length, 0);
    const disponibile = Math.max(0, b.durata - RESPIRO);
    let t = b.inizio;
    return lines.map((testo) => {
      const inizio = t;
      t += (disponibile * testo.length) / totale;
      return { inizio, fine: t, testo };
    });
  });

export const cueAt = (cues: readonly Cue[], t: number): Cue | null =>
  cues.find((q) => t >= q.inizio && t < q.fine) ?? null;

const pad = (n: number, w = 2) => String(n).padStart(w, '0');

const timestamp = (sec: number): string => {
  const ms = Math.round(sec * 1000);
  const h = Math.floor(ms / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  const s = Math.floor((ms % 60_000) / 1000);
  return `${pad(h)}:${pad(m)}:${pad(s)},${pad(ms % 1000, 3)}`;
};

export const toSrt = (cues: readonly Cue[]): string =>
  cues.map((q, i) => `${i + 1}\n${timestamp(q.inizio)} --> ${timestamp(q.fine)}\n${q.testo}\n`).join('\n');
