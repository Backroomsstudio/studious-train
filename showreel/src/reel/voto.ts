/** Legge «5,0 · 70 recensioni» dal testo della home del sito. Se la scritta cambia, `null`: restano i valori salvati. */
const SCRITTA = /(\d)[,.](\d)\s*·\s*(\d+)\s+recensioni/;

export const leggiVoto = (testo: string): { voto: string; recensioni: number } | null => {
  const m = SCRITTA.exec(testo);
  return m ? { voto: `${m[1]},${m[2]}`, recensioni: Number(m[3]) } : null;
};
