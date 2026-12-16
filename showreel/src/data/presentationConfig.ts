/**
 * TUTTI I CONTENUTI DELLO SHOWREEL E DELLA PRESENTAZIONE.
 *
 * È l'unico file da toccare per cambiare testi, dati e risorse.
 * - Un valore `null` diventa un segnaposto visibile (es. [ETÀ]) e blocca il render finale (`npm run check`).
 * - Nei testi, `{eta}`, `{nome}`, `{recensioni}`… vengono sostituiti con i valori qui sotto.
 * - Il repository è pubblico: qui vanno solo dati già pubblici.
 * - Regole di scrittura (controllate dai test): niente trattini lunghi, niente «non … ma …»,
 *   niente due punti nei titoli, nessun nome di programmi o strumenti.
 */

import type { Storia } from '../core/clips';

export type SettoreId = 'meccanica' | 'oreficeria' | 'ospitalita';
export type SettoreScelta = SettoreId | 'misto';
export type ServizioId = 'sito' | 'storie' | 'presentazioni' | 'misura';
export type ProdottoId = 'ingranaggio' | 'anello' | 'tazza';
export type StatoCalendario = 'grigio' | 'verde' | 'rosso';

export type Settore = {
  nome: string;
  prodotto: ProdottoId;
  esempi: Record<ServizioId, string>;
};

export type Ipotesi = { id: string; testo: string; confermata: boolean };

export const config = {
  persona: {
    nome: 'Luca Cappellari',
    /** ← La tua età, come numero (es. 23). Finché è null il video mostra [ETÀ]. */
    eta: null as number | null,
    citta: 'Vicenza',
    pIva: '04596940249',
  },

  studio: {
    nome: 'Backrooms Studio',
    luogo: 'Arcugnano',
    dal: 2021,
    /** Dati reali da sito-online/data/recensioni.json (`npm run check` avvisa se cambiano). */
    recensioni: { voto: '5,0', numero: 69, aggiornate: '2026-12-13' },
  },

  /** Testi a schermo, pagina per pagina. Le chiavi «titolo» sono controllate come titoli. */
  testi: {
    chiSono: {
      titolo: ['Luca', 'Cappellari.'],
      etaCitta: '{eta} anni. {citta}.',
      ruoli: ['Freelance.', 'Imprenditore.'],
      sottotitolo: 'Strumenti digitali per le aziende di qui.',
      premessa: { titolo: ['Strumenti che si fanno guardare.', 'E aiutano a vendere.'] },
      firma: 'Luca',
    },
    studio: {
      titolo: 'Prima li ho costruiti per me.',
      etichetta: '{studio} · {luogo} · dal {dal}',
      voto: '{voto} su Google',
    },
    prenotazioni: {
      titolo: 'Il sito prenota e incassa.',
      fatti: [
        { valore: '60', testo: 'giorni prenotabili' },
        { valore: '4', testo: 'modi di pagare online' },
        { valore: '30', testo: 'minuti, poi lo slot si libera' },
      ],
      callout: ['Calendario in tempo reale', 'Carta, PayPal, Apple Pay, Google Pay', 'Un pagamento per tutto l’ordine'],
      stati: [
        { colore: 'grigio' as StatoCalendario, testo: 'In attesa di pagamento' },
        { colore: 'verde' as StatoCalendario, testo: 'Pagato' },
        { colore: 'rosso' as StatoCalendario, testo: 'Da saldare in studio' },
      ],
    },
    automazioni: {
      registro: {
        titolo: 'Contabilità del mese automatica.',
        testo: 'Ogni prenotazione, una riga nel registro.',
      },
      recensioni: {
        titolo: 'Recensioni Google sul sito ogni giorno.',
        etichetta: 'recensioni',
        voto: '{voto}',
      },
    },
    dirette: {
      titolo: 'Regia per le dirette TikTok.',
      chip: ['8 grafiche', 'Voti del pubblico', 'Obiettivi in tempo reale'],
    },
    servizi: {
      sito: { titolo: 'Siti web 3D e interattivi.', numero: '01' },
      storie: { titolo: 'Storie Instagram 3D.', numero: '02' },
      presentazioni: {
        titolo: 'Presentazioni che fanno correre la vendita.',
        numero: '03',
        flusso: ['Catalogo', 'Configura', 'Preventivo'],
      },
      misura: { titolo: 'Soluzioni su misura.', numero: '04' },
      /** Sopra i telefoni della pagina 7: le storie mostrate sono vere. */
      storieEtichetta: 'Storie reali · {studio}',
    },
    valore: {
      pilastri: [
        { titolo: 'Attenzione.', testo: 'Strumenti che si fanno guardare.' },
        { titolo: 'Autorevolezza.', testo: 'Un’immagine all’altezza di Vicenza e del Veneto.' },
        { titolo: 'Tempo.', testo: 'Meno ore su presentazioni e passaggi a mano.' },
      ],
      chiusa: 'Una persona sola, dall’idea alla consegna.',
    },
    processo: {
      passi: [
        { titolo: '10 minuti', testo: 'Guardo come lavorate.' },
        { titolo: 'Demo su misura', testo: 'Vedete la vostra versione.' },
        { titolo: 'Consegna', testo: 'Seguo tutto io, fino alla fine.' },
      ],
    },
    contatti: {
      lancio: { titolo: 'Dal 1° gennaio 2027.' },
      invito: { titolo: 'Prenota 10 minuti.' },
      whatsapp: 'WhatsApp +39 324 891 1607',
      piva: 'P.IVA {piva}',
      firma: '{nome}',
      qrInvito: 'Inquadra e scrivimi.',
    },
  },

  /** Link del QR finale: apre WhatsApp con un messaggio già scritto. */
  qr: 'https://wa.me/393248911607?text=Ciao%20Luca%2C%20ho%20visto%20la%20tua%20presentazione.%20Fissiamo%2010%20minuti%3F',

  settori: {
    meccanica: {
      nome: 'Meccanica',
      prodotto: 'ingranaggio',
      esempi: {
        sito: 'Il macchinario in 3D, da girare in fiera e sul sito.',
        storie: 'Il nuovo modello presentato in quindici secondi.',
        presentazioni: 'Il catalogo tecnico sul tablet del commerciale.',
        misura: 'Dall’ordine al preventivo senza ricopiare dati.',
      },
    },
    oreficeria: {
      nome: 'Oreficeria',
      prodotto: 'anello',
      esempi: {
        sito: 'Il gioiello in 3D, con la luce che ci gira intorno.',
        storie: 'La collezione nuova in una storia.',
        presentazioni: 'Il campionario sul tablet, in fiera e dai rivenditori.',
        misura: 'Gli ordini dei rivenditori raccolti in un posto solo.',
      },
    },
    ospitalita: {
      nome: 'Ospitalità',
      prodotto: 'tazza',
      esempi: {
        sito: 'La sala e i piatti in 3D, prima ancora di arrivare.',
        storie: 'Il menu della settimana in una storia.',
        presentazioni: 'Eventi privati presentati dal tablet, con i prezzi già pronti.',
        misura: 'Prenotazioni e caparre online, come nel mio studio.',
      },
    },
  } satisfies Record<SettoreId, Settore>,

  /** Variante «misto» (default): da quale settore prende l'esempio ogni servizio. */
  misto: { sito: 'meccanica', storie: 'ospitalita', presentazioni: 'oreficeria', misura: 'ospitalita' } satisfies Record<
    ServizioId,
    SettoreId
  >,

  /** Risorse. `assets/` è generata da `npm run assets`; `shots/` sono screenshot reali del sito. */
  media: {
    musica: { file: 'assets/audio/musica.mp3', volume: 0.55 },
    /**
     * La voce di Luca, un solo file lungo quanto il video e allineato al suo inizio.
     * Mettila in media/voce.mp3, lancia `npm run assets`, poi scrivi qui 'assets/audio/voce.mp3'.
     * Con la voce, la musica scende a `musicaSotto`.
     */
    voce: { file: null as string | null, volume: 1, musicaSotto: 0.22 },
    fotoStudio: ['assets/img/studio-room.webp', 'assets/img/studio-desk.webp', 'assets/img/studio-lounge.webp'],
    schermate: {
      home: 'shots/home-desktop.jpg',
      prenota: 'shots/prenota-mobile.jpg',
      pacchetto: 'shots/pacchetto-mobile.jpg',
    },
    dirette: [
      'assets/dirette/regia.jpg',
      'assets/dirette/battle-battle.jpg',
      'assets/dirette/gara-albero.jpg',
      'assets/dirette/podcast.jpg',
    ],
    /**
     * Storie Instagram vere dello studio. Gli originali vanno in `media/storie/<id>.mp4`
     * (fuori da git: il repository è pubblico); `npm run assets` li converte e crea i poster.
     * `da` è il secondo da cui parte il tratto mostrato nel video; `durata` la lunghezza del video.
     */
    storie: [
      { id: 'lo-studio', titolo: 'Lo studio', file: 'assets/storie/lo-studio.mp4', poster: 'assets/storie/lo-studio.jpg', da: 5, durata: 34.4 },
      { id: 'dove-siamo', titolo: 'Dove siamo', file: 'assets/storie/dove-siamo.mp4', poster: 'assets/storie/dove-siamo.jpg', da: 15, durata: 26.7 },
      { id: 'prenota-dal-sito', titolo: 'Prenota dal sito', file: 'assets/storie/prenota-dal-sito.mp4', poster: 'assets/storie/prenota-dal-sito.jpg', da: 12, durata: 30.1 },
      { id: 'servizi', titolo: 'Servizi e pacchetti', file: 'assets/storie/servizi.mp4', poster: 'assets/storie/servizi.jpg', da: 2.5, durata: 44.3 },
      { id: 'recensioni', titolo: 'Recensioni', file: 'assets/storie/recensioni.mp4', poster: 'assets/storie/recensioni.jpg', da: 3, durata: 29 },
      { id: 'faq', titolo: 'Domande frequenti', file: 'assets/storie/faq.mp4', poster: 'assets/storie/faq.jpg', da: 4, durata: 52.8 },
    ] as Storia[],
    /** Le tre storie nei telefoni della pagina 7: sinistra, centro, destra. */
    storieInVideo: ['dove-siamo', 'lo-studio', 'servizi'],
  },

  /** Cose date per vere ma da confermare. Metti `confermata: true` quando hai verificato. */
  ipotesi: [
    {
      id: 'costruito-da-luca',
      testo: '«Ho costruito»: i sistemi dello studio (prenotazioni, automazioni, regia delle dirette) li ha costruiti Luca.',
      confermata: false,
    },
    {
      id: 'ruolo-socio',
      testo: '«Il mio studio»: Luca è socio di Backrooms Studio.',
      confermata: false,
    },
    {
      id: 'audio-storie',
      testo: 'L\'audio delle storie (musica compresa) si può far sentire anche fuori da Instagram, nella presentazione.',
      confermata: false,
    },
    {
      id: 'diritti-musica',
      testo: 'Il brano di sottofondo (blackhole.mp3 del sito) è vostro e si può usare nel video.',
      confermata: false,
    },
  ] as Ipotesi[],
};

export type PresentationConfig = typeof config;

type Segnaposto = { etichetta: string; descrizione: string; valore: (c: PresentationConfig) => string | number | null };

/** Valori che i testi possono richiamare con {chiave}. */
export const SEGNAPOSTI: Record<string, Segnaposto> = {
  eta: { etichetta: '[ETÀ]', descrizione: 'La tua età (persona.eta)', valore: (c) => c.persona.eta },
  nome: { etichetta: '[NOME]', descrizione: 'Nome e cognome (persona.nome)', valore: (c) => c.persona.nome || null },
  citta: { etichetta: '[CITTÀ]', descrizione: 'Città (persona.citta)', valore: (c) => c.persona.citta || null },
  piva: { etichetta: '[P.IVA]', descrizione: 'Partita IVA (persona.pIva)', valore: (c) => c.persona.pIva || null },
  studio: { etichetta: '[STUDIO]', descrizione: 'Nome dello studio (studio.nome)', valore: (c) => c.studio.nome || null },
  luogo: { etichetta: '[LUOGO]', descrizione: 'Luogo dello studio (studio.luogo)', valore: (c) => c.studio.luogo || null },
  dal: { etichetta: '[ANNO]', descrizione: 'Anno di apertura (studio.dal)', valore: (c) => c.studio.dal },
  voto: { etichetta: '[VOTO]', descrizione: 'Voto Google (studio.recensioni.voto)', valore: (c) => c.studio.recensioni.voto || null },
  recensioni: {
    etichetta: '[N]',
    descrizione: 'Numero di recensioni Google (studio.recensioni.numero)',
    valore: (c) => c.studio.recensioni.numero,
  },
};

const CHIAVE = /\{(\w+)\}/g;

/** Sostituisce {chiave} con il valore della configurazione, o con il segnaposto visibile se manca. */
export const fill = (text: string, c: PresentationConfig): string =>
  text.replace(CHIAVE, (match, key: string) => {
    const s = SEGNAPOSTI[key];
    if (!s) return match;
    const v = s.valore(c);
    return v === null || v === undefined ? s.etichetta : String(v);
  });

/** Chiavi {chiave} usate in un testo. */
export const keysIn = (text: string): string[] => [...text.matchAll(CHIAVE)].map((m) => m[1]);

/** Copia della configurazione con un'altra età (per anteprime e test). */
export const withEta = (c: PresentationConfig, eta: number | null): PresentationConfig => ({
  ...c,
  persona: { ...c.persona, eta },
});
