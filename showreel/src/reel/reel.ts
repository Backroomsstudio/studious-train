import dati from './datiSito.json';

/** Reel verticale 9:16: 30 momenti da 2 secondi. Le righe sono i sottotitoli e il testo per la voce di Luca. */
export const DURATA_MOMENTO = 2;
export const DURATA_REEL = 60;
/** La musica del sito diventa piena dal sedicesimo secondo: il reel la fa partire da lì. */
export const MUSICA_DA = 16;

export const SFX = ['whoosh', 'swoosh', 'impatto', 'sub', 'salita', 'click', 'tic', 'glitch', 'timbro', 'scintille', 'pop', 'ding'] as const;
export type SfxId = (typeof SFX)[number];
/** Un effetto sonoro, `a` secondi dopo l'inizio del suo momento. */
export type Colpo = { id: SfxId; a: number };

export const SEZIONI = [
  { id: 'apertura', etichetta: 'Il caso' },
  { id: 'sito', etichetta: 'Sito 3D' },
  { id: 'prenota', etichetta: 'Prenotazioni' },
  { id: 'storie', etichetta: 'Storie' },
  { id: 'risultati', etichetta: 'Risultati' },
  { id: 'lead', etichetta: 'Offerte' },
  { id: 'dirette', etichetta: 'Dirette' },
  { id: 'perte', etichetta: 'Per te' },
  { id: 'chiusura', etichetta: 'Contatto' },
] as const;
export type SezioneId = (typeof SEZIONI)[number]['id'];

export type Momento = { n: number; sezione: SezioneId; riga: string; sfx: Colpo[] };

/** Parole che suonerebbero come una promessa a chi guarda. */
export const PAROLE_VIETATE = ['garantit', 'otterrai', 'avrai', 'più clienti', 'più follower', 'più prenotazioni'];

export const FOLLOWER = 400;
export const MESI = 3;

const c = (id: SfxId, a = 0): Colpo => ({ id, a });
const serie = (id: SfxId, da: number, passo: number, quanti: number): Colpo[] =>
  Array.from({ length: quanti }, (_, i) => c(id, +(da + i * passo).toFixed(2)));

const righe: Array<[SezioneId, string, Colpo[]]> = [
  ['apertura', 'Questo video è fatto tutto in codice.', [c('sub'), c('scintille', 0.6)]],
  ['apertura', 'Grafica, 3D e montaggio insieme.', [c('whoosh'), c('impatto', 0.15)]],
  ['apertura', 'Ecco il caso Backrooms Studio.', [c('swoosh'), c('glitch', 0.5)]],
  ['sito', 'Un sito che si visita in 3D.', [c('whoosh')]],
  ['sito', 'Entri nella Lounge dal telefono.', [c('swoosh'), c('impatto', 0.35)]],
  ['sito', 'Nove tappe, e ti giri a 360 gradi.', [c('click'), ...serie('tic', 0.5, 0.3, 3)]],
  ['sito', 'Le luci cambiano colore con un tocco.', serie('pop', 0.2, 0.4, 4)],
  ['prenota', 'Si prenota e si paga online.', [c('whoosh'), c('click', 0.8)]],
  ['prenota', 'Il calendario è quello vero dello studio.', serie('tic', 0.2, 0.25, 5)],
  ['prenota', 'Pagato, e lo slot diventa verde.', [c('ding', 0.3), c('pop', 0.9)]],
  ['storie', 'Storie Instagram in 3D.', [c('whoosh'), c('swoosh', 0.4)]],
  ['storie', 'Lo studio, stanza per stanza.', [c('swoosh')]],
  ['storie', 'Dove siamo, con il percorso animato.', [c('pop', 0.2), c('pop', 0.9)]],
  ['storie', 'Sei storie, sei argomenti.', [c('glitch'), c('impatto', 0.6)]],
  ['risultati', `${FOLLOWER} follower in ${MESI} mesi.`, [c('salita'), c('impatto', 1.2)]],
  ['risultati', 'Sold out ogni settimana.', serie('timbro', 0.2, 0.4, 4)],
  ['risultati', `${dati.voto} su Google.`, [...serie('pop', 0.15, 0.2, 5), c('scintille', 1.15)]],
  ['risultati', `Con ${dati.recensioni} recensioni degli artisti.`, [c('swoosh'), ...serie('tic', 0.4, 0.3, 3)]],
  ['lead', 'Prima sessione a 20 euro, invece di 50.', [c('impatto'), c('timbro', 0.8)]],
  ['lead', "Al pagamento arriva l'offerta del Pass.", [c('pop'), c('scintille', 0.4)]],
  ['lead', 'Il pacchetto si compone sul sito.', serie('click', 0.2, 0.5, 3)],
  ['lead', 'Dalla storia al pagamento, un solo percorso.', [...serie('tic', 0.1, 0.3, 5), c('impatto', 1.6)]],
  ['dirette', 'Grafiche per le dirette TikTok.', [c('whoosh'), c('glitch', 0.3)]],
  ['dirette', 'Voti e classifiche in tempo reale.', [c('tic', 0.3), c('tic', 0.8), c('pop', 1.3)]],
  ['dirette', 'Tutto si comanda da una regia.', [c('click'), c('swoosh', 0.9)]],
  ['perte', 'E per la tua attività?', [c('sub'), c('salita', 0.6)]],
  ['perte', 'Siti 3D, storie, presentazioni e video.', serie('pop', 0, 0.4, 4)],
  ['perte', 'Con i tuoi prodotti e i tuoi spazi.', [c('swoosh')]],
  ['chiusura', 'Prenota 10 minuti con me.', [c('impatto'), c('scintille', 0.3)]],
  ['chiusura', 'Luca Cappellari, scrivimi su WhatsApp.', [c('sub'), c('scintille', 0.8)]],
];

export const MOMENTI: Momento[] = righe.map(([sezione, riga, sfx], i) => ({ n: i + 1, sezione, riga, sfx }));
