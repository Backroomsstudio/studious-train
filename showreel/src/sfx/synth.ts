import type { SfxId } from '../reel/reel';

/** Effetti sonori del reel, sintetizzati in codice: nessun file di terzi, nessuna licenza. */
export const SR = 48000;

const PICCO = 0.9;
/** Rampa d'ingresso e d'uscita: il suono parte e finisce da zero, senza schiocchi. */
const RAMPA_IN = 0.005;
const RAMPA_OUT = 0.01;
const DUE_PI = Math.PI * 2;

/** PRNG mulberry32: lo stesso seme dà sempre lo stesso suono. */
const prng = (seme: number) => {
  let a = seme >>> 0;
  return (): number => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const campioni = (secondi: number): number => Math.round(secondi * SR);

/** Inviluppo con salita lineare e discesa esponenziale. */
const ad = (t: number, attacco: number, discesa: number): number =>
  t < attacco ? t / attacco : Math.exp(-(t - attacco) / discesa);

/** Filtro biquadratico (RBJ) a frequenza variabile nel tempo. */
type TipoFiltro = 'passabanda' | 'passabasso' | 'passaalto';
const filtra = (x: Float32Array, tipo: TipoFiltro, freq: (t: number) => number, q: number): Float32Array => {
  const y = new Float32Array(x.length);
  let x1 = 0;
  let x2 = 0;
  let y1 = 0;
  let y2 = 0;
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  let a1 = 0;
  let a2 = 0;
  for (let i = 0; i < x.length; i++) {
    if (i % 32 === 0) {
      const w = (DUE_PI * Math.min(freq(i / SR), SR * 0.45)) / SR;
      const alfa = Math.sin(w) / (2 * q);
      const cw = Math.cos(w);
      const a0 = 1 + alfa;
      if (tipo === 'passabanda') {
        b0 = alfa / a0;
        b1 = 0;
        b2 = -alfa / a0;
      } else if (tipo === 'passabasso') {
        b0 = (1 - cw) / 2 / a0;
        b1 = (1 - cw) / a0;
        b2 = b0;
      } else {
        b0 = (1 + cw) / 2 / a0;
        b1 = -(1 + cw) / a0;
        b2 = b0;
      }
      a1 = (-2 * cw) / a0;
      a2 = (1 - alfa) / a0;
    }
    const v = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1;
    x1 = x[i];
    y2 = y1;
    y1 = v;
    y[i] = v;
  }
  return y;
};

const rumore = (n: number, casuale: () => number): Float32Array => Float32Array.from({ length: n }, () => casuale() * 2 - 1);

/** Sinusoide con frequenza che cambia nel tempo (fase integrata). */
const tono = (n: number, freq: (t: number) => number): Float32Array => {
  const y = new Float32Array(n);
  let fase = 0;
  for (let i = 0; i < n; i++) {
    fase += (DUE_PI * freq(i / SR)) / SR;
    y[i] = Math.sin(fase);
  }
  return y;
};

const moltiplica = (x: Float32Array, f: (t: number, i: number) => number): Float32Array => x.map((v, i) => v * f(i / SR, i));
const somma = (...parti: Array<[Float32Array, number]>): Float32Array => {
  const n = Math.max(...parti.map(([p]) => p.length));
  const y = new Float32Array(n);
  for (const [p, g] of parti) for (let i = 0; i < p.length; i++) y[i] += p[i] * g;
  return y;
};
const espo = (a: number, b: number, k: number): number => a * (b / a) ** k;

/** Normalizza al picco e applica le rampe ai bordi. */
const rifinisci = (x: Float32Array): Float32Array => {
  const picco = x.reduce((m, v) => Math.max(m, Math.abs(v)), 0) || 1;
  const nIn = campioni(RAMPA_IN);
  const nOut = campioni(RAMPA_OUT);
  return x.map((v, i) => {
    const kIn = i < nIn ? Math.sin(((i / nIn) * Math.PI) / 2) ** 2 : 1;
    const resto = x.length - 1 - i;
    const kOut = resto < nOut ? Math.sin(((resto / nOut) * Math.PI) / 2) ** 2 : 1;
    return (v / picco) * PICCO * kIn * kOut;
  });
};

type Generatore = (casuale: () => number) => Float32Array;

const whoosh = (durata: number, da: number, a: number, q: number): Generatore => (casuale) => {
  const n = campioni(durata);
  const banda = filtra(rumore(n, casuale), 'passabanda', (t) => espo(da, a, t / durata), q);
  return moltiplica(banda, (t) => Math.sin(Math.PI * Math.min(1, (t / durata) ** 0.8)) ** 2);
};

const GENERATORI: Record<SfxId, Generatore> = {
  whoosh: whoosh(0.7, 300, 3200, 2.2),
  swoosh: (casuale) => {
    const base = whoosh(0.35, 900, 6000, 2)(casuale);
    return filtra(base, 'passaalto', () => 500, 0.7);
  },
  impatto: (casuale) => {
    const n = campioni(1);
    // Corpo da 195 a 55 Hz saturato: le armoniche fanno sentire il colpo anche dall'altoparlante del telefono.
    const corpo = moltiplica(tono(n, (t) => 55 + 140 * Math.exp(-t / 0.05)), (t) => ad(t, 0.004, 0.3));
    const pugno = moltiplica(filtra(rumore(n, casuale), 'passabanda', () => 260, 1), (t) => ad(t, 0.003, 0.08));
    const schiocco = moltiplica(filtra(rumore(n, casuale), 'passabasso', () => 2500, 0.8), (t) => ad(t, 0.002, 0.03));
    return somma([corpo.map((v) => Math.tanh(2.5 * v)), 1], [pugno, 0.9], [schiocco, 0.6]);
  },
  sub: () => {
    const n = campioni(1.4);
    const f = (t: number) => 32 + 26 * Math.exp(-t / 0.25);
    const fondo = somma([tono(n, f), 1], [tono(n, (t) => 2 * f(t)), 0.45], [tono(n, (t) => 3 * f(t)), 0.2]);
    return moltiplica(fondo.map((v) => Math.tanh(1.5 * v)), (t) => ad(t, 0.02, 0.55));
  },
  salita: (casuale) => {
    const n = campioni(1.2);
    const aria = filtra(rumore(n, casuale), 'passabanda', (t) => espo(200, 6000, t / 1.2), 1.6);
    const voce = tono(n, (t) => espo(180, 900, t / 1.2));
    return moltiplica(somma([aria, 1], [voce, 0.25]), (t) => (t / 1.2) ** 2.2);
  },
  click: (casuale) => {
    const n = campioni(0.06);
    return somma([moltiplica(tono(n, () => 2200), (t) => ad(t, 0.001, 0.012)), 1], [moltiplica(rumore(n, casuale), (t) => ad(t, 0.0005, 0.004)), 0.3]);
  },
  tic: () => moltiplica(tono(campioni(0.045), () => 4100), (t) => ad(t, 0.0008, 0.008)),
  glitch: (casuale) => {
    const n = campioni(0.35);
    const passo = campioni(0.018);
    let livello = 0;
    let freq = 300;
    let acceso = true;
    const y = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      if (i % passo === 0) {
        acceso = casuale() > 0.3;
        freq = 120 + casuale() * 1600;
      }
      if (i % 12 === 0) livello = Math.sign(Math.sin((DUE_PI * freq * i) / SR)) * (0.6 + 0.4 * casuale());
      y[i] = acceso ? livello : 0;
    }
    return filtra(y, 'passabasso', () => 7000, 0.7);
  },
  timbro: (casuale) => {
    const n = campioni(0.5);
    const tonfo = moltiplica(tono(n, (t) => 90 + 120 * Math.exp(-t / 0.025)), (t) => ad(t, 0.002, 0.09)).map((v) => Math.tanh(2 * v));
    const carta = moltiplica(filtra(rumore(n, casuale), 'passabasso', () => 1400, 0.9), (t) => ad(t, 0.001, 0.05));
    return somma([tonfo, 1], [carta, 0.8]);
  },
  scintille: (casuale) => {
    const n = campioni(1.2);
    const parti: Array<[Float32Array, number]> = Array.from({ length: 9 }, () => {
      const f = 2000 + casuale() * 5000;
      const t0 = casuale() * 0.5;
      return [moltiplica(tono(n, () => f), (t) => (t < t0 ? 0 : ad(t - t0, 0.003, 0.22))), 0.4];
    });
    return somma(...parti);
  },
  pop: () => moltiplica(tono(campioni(0.12), (t) => 300 + 650 * Math.exp(-t / 0.02)), (t) => ad(t, 0.002, 0.035)),
  ding: () => {
    const n = campioni(1);
    const parziale = (f: number, g: number): [Float32Array, number] => [moltiplica(tono(n, () => f), (t) => ad(t, 0.003, 0.5 / (g + 0.5))), g];
    return somma(parziale(1320, 1), parziale(1760, 0.5), parziale(2640, 0.25));
  },
};

/** Il suono `id`, mono, a `SR` campioni al secondo, con picco a 0,9. */
export const genera = (id: SfxId, seme = 1): Float32Array => rifinisci(GENERATORI[id](prng(seme * 7919 + id.length)));

/** File WAV PCM 16 bit con i canali interlacciati. */
export const wav = (canali: Float32Array[], sr: number): Uint8Array => {
  const nc = canali.length;
  const n = canali[0].length;
  const dati = n * nc * 2;
  const out = new Uint8Array(44 + dati);
  const v = new DataView(out.buffer);
  const scrivi = (o: number, s: string) => [...s].forEach((ch, i) => v.setUint8(o + i, ch.charCodeAt(0)));
  scrivi(0, 'RIFF');
  v.setUint32(4, 36 + dati, true);
  scrivi(8, 'WAVE');
  scrivi(12, 'fmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, nc, true);
  v.setUint32(24, sr, true);
  v.setUint32(28, sr * nc * 2, true);
  v.setUint16(32, nc * 2, true);
  v.setUint16(34, 16, true);
  scrivi(36, 'data');
  v.setUint32(40, dati, true);
  for (let i = 0; i < n; i++) {
    for (let c = 0; c < nc; c++) {
      const s = Math.max(-1, Math.min(1, canali[c][i]));
      v.setInt16(44 + (i * nc + c) * 2, s < 0 ? Math.round(s * 32768) : Math.round(s * 32767), true);
    }
  }
  return out;
};
