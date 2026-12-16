/**
 * COPIONE E TEMPI.
 *
 * Ogni battuta: id, pagina, durata in secondi, voce (letta dal narratore e mostrata nei sottotitoli)
 * e inquadratura della camera, relativa alla stazione della pagina.
 * I tempi di inizio si calcolano sommando le durate: per allungare una battuta, accorcia un'altra
 * (il totale del 16:9 deve restare 90 s, controllato dai test).
 * Quando la voce sarà registrata, aggiorna le durate con i tempi veri.
 */
import type { BeatSpec, ShotSpec, Vec3 } from '../core/types';

export const PAGINE = [
  'chi-sono',
  'studio',
  'prenotazioni',
  'automazioni',
  'dirette',
  'siti-3d',
  'storie',
  'presentazioni',
  'su-misura',
  'valore',
  'processo',
  'contatti',
] as const;

export type PaginaId = (typeof PAGINE)[number];

const shot = (da: Vec3, a: Vec3, guarda: Vec3, larghezza: number): ShotSpec => ({ da, a, guarda, larghezza });

/** Inquadratura standard: leggera deriva da sinistra a destra davanti alla pagina. */
const LARGA = shot([-1.2, 2.7, 13.8], [1.2, 2.4, 12.9], [0, 2.3, 0], 14);

const beat = (id: string, pagina: PaginaId, durata: number, voce: string, s: ShotSpec = LARGA): BeatSpec => ({
  id,
  pagina,
  durata,
  voce,
  shot: s,
});

export const storyboard16x9: BeatSpec[] = [
  // 0:00–0:15 · Chi sono
  beat('nome', 'chi-sono', 4, 'Sono {nome}, ho {eta} anni, vivo a {citta}.', shot([0, 2.6, 9.6], [0, 2.5, 8.8], [0, 2.4, 0], 9.5)),
  beat(
    'ruolo',
    'chi-sono',
    5,
    'Freelance e imprenditore. Costruisco strumenti digitali per le aziende di qui.',
    shot([-2.4, 2.8, 10.4], [-1.2, 2.5, 10.9], [-0.5, 2.2, 0], 11),
  ),
  beat(
    'premessa',
    'chi-sono',
    6,
    'Strumenti che si fanno guardare e aiutano a vendere, senza i tempi di un’agenzia.',
    shot([1.4, 1.9, 11.8], [0.3, 2.9, 12.9], [0, 2.4, 0], 13),
  ),
  // 0:15–0:40 · Prove
  beat('studio', 'studio', 5, 'Li ho costruiti prima per il mio studio di registrazione, ad {luogo}.'),
  beat(
    'prenotazioni',
    'prenotazioni',
    7,
    'Il sito prenota e incassa da solo, con il calendario sempre aggiornato e quattro modi di pagare.',
  ),
  beat(
    'automazioni',
    'automazioni',
    6,
    'Ogni prenotazione entra nel registro del mese. Le recensioni Google arrivano sul sito da sole.',
  ),
  beat(
    'dirette',
    'dirette',
    7,
    'Per le dirette TikTok ho costruito una regia: grafiche, voti del pubblico, obiettivi in tempo reale.',
  ),
  // 0:40–1:10 · Cosa posso costruire
  beat('siti-3d', 'siti-3d', 7.5, 'Siti web 3D e interattivi, dove il prodotto si gira e si guarda da vicino.'),
  beat('storie', 'storie', 7.5, 'Storie Instagram in 3D e motion, in verticale, per lanci, promozioni e novità.'),
  beat(
    'presentazioni',
    'presentazioni',
    7.5,
    'Cataloghi e presentazioni interattive per il tablet del commerciale, con configuratori e preventivi che partono dai vostri dati.',
  ),
  beat(
    'su-misura',
    'su-misura',
    7.5,
    'E se serve altro lo costruisco su misura, partendo da come lavorate oggi e da dove perdete tempo.',
  ),
  // 1:10–1:30 · Valore e contatti
  beat('valore', 'valore', 7, 'Il risultato è semplice. Vi fate guardare, vi presentate meglio e perdete meno tempo.'),
  beat('processo', 'processo', 7, 'Si parte da dieci minuti insieme. Guardo come lavorate e preparo una demo pensata per voi.'),
  beat(
    'contatti',
    'contatti',
    6,
    'Dal primo gennaio 2027. Scrivetemi e la demo ve la porto io.',
    shot([-0.6, 2.6, 13.6], [0.4, 2.4, 12.6], [0, 2.3, 0], 14),
  ),
];

/** Versione verticale da 40 s (renderizzata nella fase successiva). */
export const storyboard9x16: BeatSpec[] = [
  beat('v-nome', 'chi-sono', 5, 'Sono {nome}, ho {eta} anni, vivo a {citta}.'),
  beat('v-premessa', 'chi-sono', 5, 'Costruisco strumenti digitali che si fanno guardare e aiutano a vendere.'),
  beat('v-prenotazioni', 'prenotazioni', 6, 'Per il mio studio ho costruito un sito che prenota e incassa da solo.'),
  beat('v-siti', 'siti-3d', 4.5, 'Siti web 3D e interattivi.'),
  beat('v-storie', 'storie', 4.5, 'Storie Instagram in 3D.'),
  beat('v-presentazioni', 'presentazioni', 5, 'Presentazioni e cataloghi interattivi per chi vende.'),
  beat('v-misura', 'su-misura', 4.5, 'E soluzioni su misura.'),
  beat('v-contatti', 'contatti', 5.5, 'Dal primo gennaio 2027. Scrivetemi e la demo ve la porto io.'),
];
