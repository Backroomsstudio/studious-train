# Showreel 3D e presentazione interattiva di Luca Cappellari: design

Data: 2026-12-16 · Lancio dell'offerta: 1° gennaio 2027 · Approvato: «tutto default e opzione A».

## 1. Intento

Luca Cappellari, freelance e imprenditore di Vicenza, dal 1° gennaio 2027 propone alle aziende della provincia
siti web 3D, storie Instagram 3D, acceleratori di presentazione e soluzioni su misura. Gli serve un unico
strumento di vendita che:

1. dica chi è (nome, età, Vicenza, freelance e imprenditore);
2. provi che sa costruire, mostrando ciò che ha già costruito e fa girare per il suo studio di registrazione;
3. mostri cosa può fare per un'azienda di Vicenza, con esempi del settore di chi guarda;
4. chiuda con valore e un invito concreto (10 minuti, demo su misura, WhatsApp).

Lo stesso materiale deve funzionare in due forme: **presentazione interattiva** da tablet o portatile durante
le visite, e **video MP4** da mandare dopo una visita o un messaggio 1:1.

**Successo:** Luca apre la presentazione sul tablet in un ufficio, la guida in 2–3 minuti, e alla fine il
titolare inquadra il QR. Il video da 1:30 si manda su WhatsApp senza spiegazioni. Ogni dato si cambia in un file.

## 2. Obiettivi, non obiettivi, anti-obiettivi

**Obiettivi (rilascio del 1° gennaio)**
- Presentazione interattiva offline, a pagine, guidata con tocco, swipe, frecce o tastiera.
- MP4 16:9 1920×1080, 30 fps, 1:30, con sottotitoli incisi e file SRT.
- Un file di configurazione unico per persona, prove, servizi, settori, valore e CTA.
- Uno storyboard a tempi con voce e sottotitoli allineati.
- Tre varianti di settore (meccanica, oreficeria, ospitalità) più «misto», scelte da parametro.

**Subito dopo (fase successiva, non in questo rilascio)**
- Versione 9:16 1080×1920 da 30–45 s con impaginazione verticale dedicata (lo storyboard verticale è già nel
  file, la composizione verticale arriva dopo).
- Voce registrata da Luca in studio e ritaratura dei tempi sulla registrazione vera.

**Non obiettivi:** sito pubblico, CMS, analytics, editor visuale.

**Anti-obiettivi (anche se funziona, è un fallimento se…)**
- compare un fatto o un numero non vero o non verificabile;
- si promettono vendite, clienti, follower o prenotazioni in più;
- compaiono nomi di programmi di generazione o strumenti interni;
- sembra un template da agenzia o «cheesy»;
- serve toccare codice 3D per cambiare un testo.

## 3. Vincoli

- Tempo: 16 giorni con le feste. Si consegna prima ciò che serve alla prima visita.
- Regole della linea B2B di Luca (skill `brand-kit-attivita-locali`): a nome di Luca, niente nomi di strumenti,
  niente promesse di risultati, primo contatto sempre 1:1, testi senza titoli con due punti, senza «non X ma Y»,
  senza trattini lunghi, senza elenchi di tre aggettivi, slogan brevi col punto finale.
- Eccezione decisa (domanda 1, default): **Backrooms Studio è nominato come caso studio**, perché è la prova più
  forte e verificabile. Marchio, contatti e firma restano di Luca.
- Solo dati reali. Dove manca un dato: segnaposto visibile (`[ETÀ]`) e controllo `npm run check` che blocca il
  render finale finché resta qualcosa da completare.
- Il repository è **pubblico**: nella configurazione vanno solo dati già pubblici (nome, P.IVA, WhatsApp dello
  studio). Niente email personali.
- Non si tocca il sito pubblicato (`sito-online/`) né l'app Next.js della radice. Commit con `[skip netlify]`.
- Rendering nel container senza GPU: Chrome headless shell con SwiftShader. Il 3D deve restare leggero.

## 4. Approcci considerati

| | Approccio | Pro | Contro |
|---|---|---|---|
| **A (scelto)** | Remotion per il video + React Three Fiber per il 3D, stesse scene in una presentazione Vite | Scene scritte una volta; tempo a fotogrammi, quindi voce e sottotitoli esatti; MP4 da riga di comando; Luca usa già Remotion; licenza gratuita fino a 3 persone | Due modi di far avanzare il tempo da tenere allineati |
| B | Solo web, video registrato dallo schermo | Più semplice | Fotogrammi persi, sincronia a mano, qualità variabile |
| C | Blender o After Effects + pagina web a parte | Tetto visivo più alto | Nessun file di configurazione, ogni modifica è manuale, due prodotti |

Scelto A dall'utente. Il problema dei due «motori del tempo» si risolve così: **ogni scena è una funzione del
tempo globale `t` in secondi**. Remotion passa `t = frame / fps`; la presentazione fa avanzare `t` con il proprio
orologio e si ferma alla fine di ogni pagina. Nessuna animazione usa un orologio proprio.

## 5. Decisioni prese (default approvati)

1. Presenta Luca Cappellari, a suo nome. Età da completare (`[ETÀ]`). Backrooms Studio come caso studio.
2. Prove: prenotazioni e pagamenti online, contabilità e recensioni automatiche, regia per le dirette TikTok,
   lo studio stesso. Numeri mostrati: solo 5,0 su Google (con il conteggio reale preso da
   `sito-online/data/recensioni.json`) e «dal 2021». Gli altri dati a schermo sono **fatti del sistema**
   verificabili nel codice (60 giorni prenotabili, slot liberato dopo 30 minuti, 4 modi di pagare online,
   8 grafiche per le dirette).
3. Nessun prezzo nel video. Prezzi «da…» solo nell'ultima pagina della presentazione, spenti di base
   (`cta.mostraPrezzi = false`) finché Luca non conferma l'ultima versione del Manuale.
4. CTA: «Prenota 10 minuti», QR verso WhatsApp, data di lancio.
5. Un video unico con esempi per settore scambiabili (`?settore=` e prop Remotion `settore`).
6. Look della linea di Luca: fondo chiaro, nero pieno, un colore firma (arancio segnale) e un accento (blu
   cobalto). Unbounded 800 per i titoli, Instrument Sans per i testi, IBM Plex Mono per etichette, Caveat per la
   firma. Tono diretto, frasi brevi col punto.
7. Voce di Luca registrata in studio (fase successiva). Musica: il brano del tour 3D del sito
   (`blackhole.mp3`), da confermare per diritti; nel frattempo è la traccia di base.
8. Rilascio del 1° gennaio: presentazione interattiva + MP4 16:9. 9:16 subito dopo.
9. Tutto in codice; esportazione anche in sequenza PNG se serve il montaggio.
10. Codice in `showreel/` in questo repository.

Ipotesi da confermare (marcate nel file di configurazione e mostrate da `npm run check`):
- che Luca abbia costruito lui i sistemi mostrati («Ho costruito»);
- il ruolo di Luca nello studio («socio»);
- i diritti del brano usato come musica.

## 6. Copione e storyboard 16:9 (1:30)

Voce: circa 197 parole, al massimo 2,5 parole al secondo per battuta. Testi a schermo senza due punti.

| # | Tempo | Pagina | A schermo | Voce |
|---|---|---|---|---|
| 1 | 0:00–0:04 | Chi sono | LUCA CAPPELLARI. · [ETÀ] ANNI. VICENZA. | Sono Luca Cappellari, ho [ETÀ] anni, vivo a Vicenza. |
| 2 | 0:04–0:09 | Chi sono | Freelance. Imprenditore. · Strumenti digitali per le aziende di qui. | Freelance e imprenditore. Costruisco strumenti digitali per le aziende di qui. |
| 3 | 0:09–0:15 | Chi sono | Strumenti che si fanno guardare. · E aiutano a vendere. | Strumenti che si fanno guardare e aiutano a vendere, senza i tempi di un'agenzia. |
| 4 | 0:15–0:20 | Il mio studio | Prima li ho costruiti per me. · Backrooms Studio · Arcugnano · dal 2021 · 5,0 su Google | Li ho costruiti prima per il mio studio di registrazione, ad Arcugnano. |
| 5 | 0:20–0:27 | Prenotazioni | Il sito prenota e incassa. · Calendario in tempo reale · 60 giorni prenotabili · Carta, PayPal, Apple Pay, Google Pay · Slot libero dopo 30 minuti | Il sito prenota e incassa da solo, con il calendario sempre aggiornato e quattro modi di pagare. |
| 6 | 0:27–0:33 | Automazioni | Contabilità del mese automatica. · Recensioni Google sul sito ogni giorno. · 5,0 · N recensioni | Ogni prenotazione entra nel registro del mese. Le recensioni Google arrivano sul sito da sole. |
| 7 | 0:33–0:40 | Dirette | Regia per le dirette TikTok. · 8 grafiche · Voti del pubblico · Obiettivi in tempo reale | Per le dirette TikTok ho costruito una regia: grafiche, voti del pubblico, obiettivi in tempo reale. |
| 8 | 0:40–0:47.5 | Siti 3D | Siti web 3D e interattivi. · esempio del settore | Siti web 3D e interattivi, dove il prodotto si gira e si guarda da vicino. |
| 9 | 0:47.5–0:55 | Storie | Storie Instagram 3D. · esempio del settore | Storie Instagram in 3D e motion, in verticale, per lanci, promozioni e novità. |
| 10 | 0:55–1:02.5 | Presentazioni | Presentazioni che fanno correre la vendita. · Catalogo → Configura → Preventivo | Cataloghi e presentazioni interattive per il tablet del commerciale, con configuratori e preventivi che partono dai vostri dati. |
| 11 | 1:02.5–1:10 | Su misura | Soluzioni su misura. · esempio del settore | E se serve altro lo costruisco su misura, partendo da come lavorate oggi e da dove perdete tempo. |
| 12 | 1:10–1:17 | Valore | Attenzione. Autorevolezza. Tempo. · Una persona sola, dall'idea alla consegna. | Il risultato è semplice. Vi fate guardare, vi presentate meglio e perdete meno tempo. |
| 13 | 1:17–1:24 | Come lavoro | 10 minuti → Demo su misura → Consegna | Si parte da dieci minuti insieme. Guardo come lavorate e preparo una demo pensata per voi. |
| 14 | 1:24–1:30 | Contatti | Dal 1° gennaio 2027. · Prenota 10 minuti. · QR WhatsApp · firma | Dal primo gennaio 2027. Scrivetemi e la demo ve la porto io. |

Esempi di settore (pagine 8, 9, 10, 11):

| | Meccanica | Oreficeria | Ospitalità |
|---|---|---|---|
| Sito 3D | Il macchinario in 3D, da girare in fiera e sul sito. | Il gioiello in 3D, con la luce che ci gira intorno. | La sala e i piatti in 3D, prima ancora di arrivare. |
| Storie | Il nuovo modello presentato in quindici secondi. | La collezione nuova in una storia. | Il menu della settimana in una storia. |
| Presentazioni | Il catalogo tecnico sul tablet del commerciale. | Il campionario sul tablet, in fiera e dai rivenditori. | Eventi privati presentati dal tablet, con i prezzi già pronti. |
| Su misura | Dall'ordine al preventivo senza ricopiare dati. | Gli ordini dei rivenditori raccolti in un posto solo. | Prenotazioni e caparre online, come nel mio studio. |

«Misto» (default): sito → meccanica, storie → ospitalità, presentazioni → oreficeria, su misura → ospitalità.

Lo storyboard verticale 9:16 (circa 40 s: battute 1, 3, 5, 8, 9, 10, 11, 14 accorciate) è scritto nel file dati
ma renderizzato nella fase successiva.

## 7. Come funziona

### Mondo e camera
Un solo mondo 3D. Ogni pagina è una «stazione» lungo l'asse x, collegate a terra da una linea del colore firma.
Ogni battuta ha un'inquadratura (posizione e punto guardato, relativi alla stazione) che deriva lentamente;
nel primo secondo e mezzo di ogni battuta la camera passa con un'easing dall'inquadratura precedente.
La distanza si adatta al formato dello schermo perché la larghezza utile resti in quadro anche su schermi stretti.
Si disegnano solo le stazioni vicine al tempo corrente.

### Kit di componenti 3D
`Txt` (testo disegnato su canvas con i font della pagina, misurato per stare nella larghezza), `Kinetic` (parole
che entrano in sequenza), `Card` (lastra arrotondata con titolo e testo), `Counter` (numero che sale),
`Callout` (linea che si disegna da un punto a un'etichetta), `Chip`, `Screen` (immagine reale su lastra),
`Phone`, `Tablet`, `Browser`, prodotti per settore (ingranaggio, anello, tazza), `QR`, ombre morbide, luci con
ambiente generato in locale (nessun file scaricato a runtime).

### Dati
- `src/data/presentationConfig.ts`: persona, studio, prove, servizi, settori, valore, processo, CTA, media,
  segnaposto e ipotesi. È l'unico file da toccare per i contenuti.
- `src/data/storyboard.ts`: battute con id, pagina, durata, testi a schermo (chiavi verso la configurazione),
  voce, inquadratura. Il tempo di inizio si calcola sommando le durate.
- Sottotitoli: la voce di ogni battuta si divide in righe brevi, temporizzate in proporzione ai caratteri.
  `npm run srt` scrive il file SRT dallo stesso storyboard.

### Due modi di riproduzione
- **Video (Remotion):** composizione `Showreel16x9`, 2700 fotogrammi, props `{ settore }`. Musica con dissolvenza.
  Sottotitoli incisi in sovraimpressione HTML.
- **Presentazione (Vite):** stesso `Stage`. Si apre sulla pagina 1, riproduce le battute della pagina e si ferma
  sull'ultimo fotogramma con un leggero movimento. Avanti con tocco, swipe, frecce, spazio; `#s1…#s12` per
  saltare; `?settore=` per la variante; `S` sottotitoli, `F` schermo intero. Funziona aperta dallo ZIP, senza rete.

### Controlli di qualità
- Test unitari (Vitest) su tempi, sottotitoli, camera, navigazione, settori, controllo di prontezza e regole di
  scrittura (nessun trattino lungo, nessun «non … ma», nessun nome di strumento nei testi per il cliente).
- `npm run check`: elenca segnaposto e ipotesi; con `--strict` fallisce se ne resta uno.
- Fotogrammi chiave renderizzati e controllati a vista; screenshot della presentazione a 1440×900 e 1180×820.

## 8. Cosa resta al costruttore

Forme e movimenti esatti delle scene, dimensioni dei testi, inquadrature precise, scelta degli screenshot reali
(sito pubblicato e grafiche delle dirette), struttura dei test. Tutto dentro i vincoli sopra.

## 9. Aggiornamento del 16 dicembre: storie vere

Luca ha dato sei storie Instagram 3D realizzate per lo studio: lo studio, dove siamo, prenota dal sito,
servizi e pacchetti, recensioni, domande frequenti. Sono prove più forti di qualsiasi esempio costruito.

- **Video, pagina 7:** i tre telefoni mostrano tre storie vere che scorrono (dove siamo, lo studio, servizi),
  con l'etichetta «Storie reali · Backrooms Studio». Tratti scelti tra le scene 3D, lontano dai prezzi.
  Senza audio: sotto resta la musica del video. Il testo d'esempio del settore resta a sinistra.
- **Presentazione:** stessa pagina, e in più una galleria con tutte e sei le storie da far partire durante
  l'incontro, con l'audio attivabile.
- **File:** gli originali stanno in `showreel/media/storie/` e restano fuori da git perché il repository è
  pubblico; `npm run assets` li converte (720×1280) e crea un poster per ciascuno. Se mancano, il telefono
  mostra uno schermo pieno e il render non si ferma.
- **Ipotesi in più da confermare:** l'audio delle storie si può far sentire fuori da Instagram.
