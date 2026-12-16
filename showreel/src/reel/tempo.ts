import { DURATA_MOMENTO, DURATA_REEL, MOMENTI, type SezioneId } from './reel';

/** Tolleranza per i tempi calcolati da fotogramma / fps. */
const EPS = 1e-9;
/** Quanto dura il colpo visivo di un taglio (spinta delle particelle, lampo). */
const DECADIMENTO_COLPO = 0.12;

const ultimo = MOMENTI.length - 1;

/** Momento in corso a `t`: indice da 0, tempo locale e avanzamento 0..1. */
export const momentoA = (t: number): { indice: number; lt: number; p: number } => {
  const tt = Number.isFinite(t) ? Math.min(DURATA_REEL, Math.max(0, t)) : 0;
  const indice = Math.min(ultimo, Math.floor(tt / DURATA_MOMENTO + EPS));
  const lt = Math.max(0, tt - indice * DURATA_MOMENTO);
  return { indice, lt, p: lt / DURATA_MOMENTO };
};

export const inizioSezione = (id: SezioneId): number => MOMENTI.findIndex((m) => m.sezione === id) * DURATA_MOMENTO;

/** Sezione in corso, tempo dall'inizio della sezione e numero del momento dentro la sezione (da 0). */
export const sezioneA = (t: number): { id: SezioneId; lt: number; momento: number } => {
  const { indice, lt } = momentoA(t);
  const id = MOMENTI[indice].sezione;
  const primo = MOMENTI.findIndex((m) => m.sezione === id);
  return { id, lt: (indice - primo) * DURATA_MOMENTO + lt, momento: indice - primo };
};

/** 1 al taglio, poi si spegne in fretta: guida i colpi visivi. */
export const colpo = (t: number): number => Math.exp(-momentoA(t).lt / DECADIMENTO_COLPO);

/** Intensità massima del lampo bianco: un respiro di luce, non un flash. */
export const LAMPO_MASSIMO = 0.1;
/** Quanto dura, al massimo, il lampo all'inizio di una sezione. */
const DURATA_LAMPO = 0.2;

/** Lampo bianco sopra il quadro: solo quando inizia una nuova sezione, mai a ogni taglio. */
export const lampoBianco = (t: number): number => {
  if (t < DURATA_LAMPO || sezioneA(t).lt >= DURATA_LAMPO) return 0;
  const k = colpo(t);
  return k * k * LAMPO_MASSIMO;
};
