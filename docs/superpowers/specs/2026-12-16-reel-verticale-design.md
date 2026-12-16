# Reel verticale 9:16 · design

Approvato da Luca il 16 dicembre 2026 («procedi»). Si aggiunge allo showreel del 16 dicembre (`2026-12-16-showreel-3d-design.md`): stesso progetto `showreel/`, stessa architettura a funzioni pure del tempo.

## Perché

Il video stesso deve essere la prova di quello che Luca sa fare: grafica animata, 3D, montaggio veloce, effetti visivi e sonori. Presenta a 360 gradi il lavoro fatto per Backrooms Studio, con i risultati, a un'attività di Vicenza che lo guarda sul telefono.

## Obiettivi

- 1080×1920, 30 fps, 60 secondi esatti: 30 momenti da 2 secondi. A ogni momento cambia l'inquadratura o entra un elemento nuovo, parte almeno un effetto sonoro e una riga di sottotitolo.
- Riprese vere del sito backroomsstudio.it: home con il 3D, tour 3D (9 tappe, 360°, colori dei LED), prenotazione, calendario, «Crea il tuo pacchetto», pagine per Google.
- Le 6 storie Instagram vere, le grafiche delle dirette TikTok, le foto dello studio.
- Risultati con le parole di Luca: «400 follower in 3 mesi», «Sold out ogni settimana». Voto e numero di recensioni letti dal sito al momento della ripresa (oggi 5,0 e 70).
- Lead magnet: prima sessione a 20 € invece di 50, offerta del Pass al pagamento (solo «−10%», niente prezzi dei Pass), «Crea il tuo pacchetto».
- Effetti visivi: fondo shader animato, particelle, scie di luce, bagliore, separazione dei colori a ogni taglio, grana, lampi.
- Effetti sonori generati in codice (whoosh, impatti, salite, click, tic, timbri, scintille), sotto la musica del sito.
- Sottotitoli in stile testi di Apple Music: grandi, bianchi, in grassetto, allineati a sinistra; le parole si accendono una alla volta, la riga che esce sale e sfuma.

## Non obiettivi

- La presentazione interattiva e il video 16:9 restano come sono.
- Niente voce sintetica: il testo è scritto per la voce di Luca, che si aggiungerà dopo senza rifare il montaggio.
- Niente grafici di crescita: per i follower abbiamo solo il totale, la curva sarebbe inventata.

## Anti-obiettivi

- Promettere a chi guarda follower, clienti o prenotazioni. I numeri portano l'etichetta «Risultati di Backrooms Studio».
- Nomi di strumenti o programmi nel video. Link claude.ai.
- Qualunque azione sul sito vero oltre alla lettura: durante le riprese ogni richiesta che non è GET viene bloccata, così nessuno slot finisce nel calendario dello studio.

## Approcci considerati

1. **Remotion + React Three Fiber nello stesso progetto (scelto).** Riusa telefoni, QR, font, storie e il resto del kit 3D; il tempo è una funzione pura, quindi ogni fotogramma è riproducibile e testabile.
2. Montaggio a parte con un programma di editing: più veloce da provare, ma fuori dal «tutto in codice» deciso il 16 dicembre e non ripetibile per le varianti.
3. Video generati da un servizio esterno: costi a credito e immagini inventate al posto del lavoro vero.

## Decisioni di Luca

- Video verticale come pezzo principale, un evento ogni 2 secondi, sottotitoli in stile Apple.
- Lead magnet: i tre del sito.
- Numeri: le sue parole esatte.

## Decisioni mie (da correggere se serve)

- La musica del sito (`musica.mp3`) non ha un battito netto: l'analisi trova la stessa forza sui battiti e tra un battito e l'altro. Il ritmo lo danno la griglia da 2 secondi e gli effetti sonori; la musica parte dal sedicesimo secondo, dove diventa piena.
- Fondo scuro: particelle, scie e bagliore risaltano solo sul nero. Restano l'arancione #FF4A1C e il blu.
- Carattere dei sottotitoli: Inter (il più vicino a quello Apple tra quelli liberi), 800.
- Barra di avanzamento in alto a 30 segmenti, come le storie di Instagram.
- Il testo evita «ho costruito» (l'ipotesi `costruito-da-luca` non è confermata): parla del «caso Backrooms Studio».
- Riprese salvate in `public/assets/reel/` (ignorata da git come le altre risorse) e rigenerate da `npm run riprese`.

## Scaletta (30 momenti × 2 s)

| Momenti | Sezione | Cosa si vede |
| --- | --- | --- |
| 1–3 | Apertura | particelle che formano il nome in 3D, esplosione, tunnel di luce nella foto dello studio |
| 4–7 | Sito | telefono 3D con la home, zoom nello schermo, tour 3D a tutto schermo, cambio colore dei LED |
| 8–10 | Prenotazioni | questionario, calendario vero, casella che diventa verde e notifica |
| 11–14 | Storie | tre telefoni in volo, primi piani, griglia delle 6 storie |
| 15–18 | Risultati | contatore 3D 0→400, timbri «Sold out» sulle settimane, 5 stelle 3D, recensioni a cascata |
| 19–22 | Lead magnet | cartellino €20 con €50 barrato, offerta del Pass, configuratore, percorso storia → sito → tour → prenota → pagato |
| 23–25 | Dirette TikTok | battle, gara con classifica, regia |
| 26–28 | Per te | «E per la tua attività?», i quattro servizi, i settori |
| 29–30 | Chiusura | «Prenota 10 minuti», QR WhatsApp, nome e numero |

## Lasciato a chi costruisce

Movimenti di camera, colori esatti degli effetti, scelta del suono per ogni momento, forma del microfono e delle stelle 3D, purché si rispettino griglia, testi e regole di scrittura.

## Stato (16 dicembre 2026)

Fatto: `out/reel-9x16.mp4`, 1080×1920, 60 s, 1800 fotogrammi, audio AAC con picco a −2,2 dBFS
(copia leggera per l'invio: `out/reel-9x16-instagram.mp4`). Riprese del sito del 16 dicembre, voto
e recensioni letti dalla home (5,0 · 70).

Cambiato rispetto al design: il Pass è una scheda 3D con «−10%» e non una schermata (sulla home da
telefono la scheda non è visibile, e la finestra al pagamento chiederebbe dati inventati).

Da confermare prima di pubblicare: i diritti della musica (ipotesi `diritti-musica`).

## Revisione dopo la prima visione (16 dicembre 2026)

Richiesta di Luca: «le scritte devono essere sempre o bianche o oro» e via l'«effetto di disturbo».

- Scritte: solo bianco `#FFFFFF` e oro `#E3B341`. Le scene scrivono con `Scritta`, `Scritta3D` e
  `Pillola` (`src/reel/scene/scritte.tsx`), che non accettano altri colori.
- Palette: oro, oro chiaro, ambra e blu notte (`TONI_REEL` in `src/three/theme.ts`). Via arancio,
  blu accento e viola da bordi, aloni, luci, particelle e fondo. Restano i colori che sono
  contenuto: gli stati del calendario del sito e le luci del tour 3D.
- Disturbo tolto: grana, separazione dei colori ai tagli, tremolio della sfida in diretta, suono
  glitch. Il lampo bianco ora c'è solo quando cambia sezione (al massimo 10%), il fondo non pulsa più.
- Sottotitoli: la parola non detta non si vede (prima restava grigia); compare bianca salendo dal
  basso. Le parole arrivano entro 1,2 s, così la riga intera resta ferma almeno mezzo secondo.
- I test in `src/reel/stile.test.ts` tengono ferme queste regole.
