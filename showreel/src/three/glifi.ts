import * as THREE from 'three';

/** Un comando di tracciato come lo dà opentype.js (coordinate di schermo, y in giù). */
export type Comando = {
  type: 'M' | 'L' | 'Q' | 'C' | 'Z';
  x?: number;
  y?: number;
  x1?: number;
  y1?: number;
  x2?: number;
  y2?: number;
};

/** Suddivisioni per curva: bastano per lettere lisce a tutto schermo. */
const DIVISIONI = 8;

type Contorno = { punti: THREE.Vector2[]; area: number };

const contorni = (comandi: readonly Comando[]): Contorno[] => {
  const percorsi: THREE.Path[] = [];
  let p: THREE.Path | null = null;
  const n = (v: number | undefined) => v ?? 0;
  for (const c of comandi) {
    if (c.type === 'M') {
      p = new THREE.Path();
      p.moveTo(n(c.x), -n(c.y));
      percorsi.push(p);
    } else if (p && c.type === 'L') p.lineTo(n(c.x), -n(c.y));
    else if (p && c.type === 'Q') p.quadraticCurveTo(n(c.x1), -n(c.y1), n(c.x), -n(c.y));
    else if (p && c.type === 'C') p.bezierCurveTo(n(c.x1), -n(c.y1), n(c.x2), -n(c.y2), n(c.x), -n(c.y));
    else if (p && c.type === 'Z') p.closePath();
  }
  return percorsi
    .map((q) => {
      const punti = q.getPoints(DIVISIONI);
      return { punti, area: THREE.ShapeUtils.area(punti) };
    })
    .filter((c) => c.punti.length >= 3 && Math.abs(c.area) > 1e-9);
};

/** Punto dentro poligono (pari/dispari). */
const dentro = (p: THREE.Vector2, poli: readonly THREE.Vector2[]): boolean => {
  let in_ = false;
  for (let i = 0, j = poli.length - 1; i < poli.length; j = i++) {
    const a = poli[i];
    const b = poli[j];
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) in_ = !in_;
  }
  return in_;
};

/**
 * Forme piene con i loro buchi da un tracciato di lettere.
 * Il verso dei pieni lo decide il contorno più grande: così vanno bene sia i font TrueType sia quelli PostScript.
 */
export const comandiInForme = (comandi: readonly Comando[]): THREE.Shape[] => {
  const tutti = contorni(comandi);
  if (!tutti.length) return [];
  const maggiore = tutti.reduce((a, b) => (Math.abs(b.area) > Math.abs(a.area) ? b : a));
  const verso = Math.sign(maggiore.area);
  const pieni = tutti.filter((c) => Math.sign(c.area) === verso).map((c) => ({ c, forma: new THREE.Shape(c.punti) }));
  for (const buco of tutti.filter((c) => Math.sign(c.area) !== verso)) {
    const contenitori = pieni.filter((s) => dentro(buco.punti[0], s.c.punti));
    const piuPiccolo = contenitori.sort((a, b) => Math.abs(a.c.area) - Math.abs(b.c.area))[0];
    piuPiccolo?.forma.holes.push(new THREE.Path(buco.punti));
  }
  return pieni.map((s) => s.forma);
};
