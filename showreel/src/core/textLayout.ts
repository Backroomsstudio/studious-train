export type Measure = (s: string) => number;

/** Va a capo sugli spazi (e sui \n espliciti) senza mai spezzare una parola. */
export const wrapLines = (text: string, measure: Measure, maxWidth: number): string[] =>
  text.split('\n').flatMap((paragraph) => {
    const lines: string[] = [];
    let line = '';
    for (const word of paragraph.split(/\s+/).filter(Boolean)) {
      const next = line ? `${line} ${word}` : word;
      if (line && measure(next) > maxWidth) {
        lines.push(line);
        line = word;
      } else {
        line = next;
      }
    }
    if (line) lines.push(line);
    return lines;
  });

/** Passo con cui il testo si rimpicciolisce per stare nello spazio. */
const PASSO = 0.95;

/** La dimensione più grande (tra sizeMin e sizeMax) a cui il testo sta in maxLines righe larghe maxWidth. */
export const fitFont = (
  text: string,
  measureAt: (size: number) => Measure,
  maxWidth: number,
  maxLines: number,
  sizeMax: number,
  sizeMin: number,
): { size: number; lines: string[] } => {
  for (let size = sizeMax; size > sizeMin; size *= PASSO) {
    const measure = measureAt(size);
    const lines = wrapLines(text, measure, maxWidth);
    if (lines.length <= maxLines && lines.every((l) => measure(l) <= maxWidth)) return { size, lines };
  }
  return { size: sizeMin, lines: wrapLines(text, measureAt(sizeMin), maxWidth) };
};
