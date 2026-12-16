# Showreel 3D e presentazione · Luca Cappellari

Da una sola configurazione escono due cose:

- **il video** 16:9 da 1:30 (1920×1080), con sottotitoli incisi e file SRT;
- **la presentazione interattiva**, uno ZIP che si apre con doppio clic, anche senza internet.

Le 12 pagine sono le stesse nei due casi: chi sono, lo studio, prenotazioni, automazioni, dirette,
siti 3D, storie Instagram, presentazioni, su misura, valore, come si lavora, contatti.

## Primo avvio

Serve Node 22.

```bash
cd showreel
npm install
npm run assets      # foto, grafiche, musica e storie in public/assets/
```

Le sei storie Instagram vere non stanno in git (il repository è pubblico). Mettile in
`showreel/media/storie/` con questi nomi, poi lancia `npm run assets`:

| File | Storia |
|---|---|
| `lo-studio.mp4` | Lo studio |
| `dove-siamo.mp4` | Dove siamo |
| `prenota-dal-sito.mp4` | Prenota dal sito |
| `servizi.mp4` | Servizi e pacchetti |
| `recensioni.mp4` | Recensioni |
| `faq.mp4` | Domande frequenti |

Senza questi file tutto funziona lo stesso, ma i telefoni della pagina 7 restano neri.

## Dove si cambiano i contenuti

- **`src/data/presentationConfig.ts`** è l'unico file per testi, dati e risorse:
  - età, città e P.IVA;
  - voto e numero delle recensioni;
  - i testi di ogni pagina e gli esempi per settore;
  - le storie (quali e da che secondo partono nel video);
  - le ipotesi da confermare.
  Un valore `null` diventa un segnaposto visibile, per esempio `[ETÀ]`.
- **`src/data/storyboard.ts`** contiene le battute: cosa dice la voce, quanto dura ogni battuta e
  da dove la guarda la camera.

Le regole di scrittura sono controllate dai test: niente trattini lunghi, niente «non … ma …», niente due
punti nei titoli, nessun nome di programmi.

## Comandi

| Comando | Cosa fa |
|---|---|
| `npm run dev` | Presentazione nel browser, si aggiorna mentre modifichi |
| `npm run check` | Elenca cosa manca, cosa è da confermare e cosa non è ancora inserito |
| `npm run still` | Un fotogramma per pagina e un foglio unico in `out/stills/` (`-- --t=21.5,33` per istanti precisi) |
| `npm run render:draft` | Video di prova a metà risoluzione, con la scritta BOZZA |
| `npm run render` | Video finale `out/showreel-16x9.mp4` e sottotitoli `out/showreel-16x9.srt`; si rifiuta se manca qualcosa |
| `npm run pack` | ZIP della presentazione: `out/presentazione-luca-cappellari.zip` |
| `npm run shots` | Apre lo ZIP come un cliente (senza rete, portatile e tablet) e controlla che tutto funzioni |
| `npm run studio` | Remotion Studio per scorrere il video fotogramma per fotogramma |
| `npm test` | Test (tempi, camera, sottotitoli, navigazione, testi) |

Variante di settore: `?settore=meccanica`, `?settore=oreficeria` o `?settore=ospitalita` nell'indirizzo
della presentazione; per il video `npx remotion render src/remotion/index.ts Showreel16x9 out/video.mp4 --props='{"settore":"oreficeria"}'`.

## Reel verticale 9:16

Un minuto per Instagram e TikTok, 1080×1920: 30 momenti da 2 secondi, in ognuno succede qualcosa
(taglio, mossa di camera, effetto sonoro). Racconta il caso Backrooms Studio con il sito vero ripreso
dal telefono, il tour 3D, la prenotazione, le storie, i risultati, le offerte, le dirette e il contatto.

| Comando | Cosa fa |
|---|---|
| `npm run riprese` | Riprende il sito vero da telefono: `home.mp4`, `tour.mp4` e le foto in `public/assets/reel/` (fuori da git). Fa solo letture: nessuna prenotazione, nessun dato inserito. Aggiorna voto e numero di recensioni in `src/reel/datiSito.json` |
| `npm run sfx` | Rigenera i 12 effetti sonori in `public/assets/sfx/` (sono calcolati, non scaricati) |
| `npm run still -- --comp=Verticale` | Un fotogramma per momento e un foglio unico in `out/stills-reel/` |
| `npm run render:reel` | Video finale `out/reel-9x16.mp4` |

- **Testi e tempi**: le 30 righe dei sottotitoli e gli effetti di ogni momento sono in `src/reel/reel.ts`.
  Ogni riga deve stare in due righe di sottotitolo; i test bloccano le parole che promettono risultati.
- **Senza riprese** il reel si fa lo stesso: i telefoni restano scuri. Lancia `npm run riprese` prima del render.
- **Musica**: parte dal sedicesimo secondo del brano, dove entra piena (`MUSICA_DA` in `src/reel/reel.ts`).
  Prima di pubblicare va confermato che il brano si può usare (ipotesi `diritti-musica`).

## Usare la presentazione all'incontro

Apri `index.html` dallo ZIP scompattato, con Chrome, Edge o Safari, e tieni la cartella `storie` accanto.

- **Avanti:** tocco, clic, spazio, freccia destra, swipe verso sinistra. Ogni pagina si anima e si ferma.
- **Indietro:** freccia sinistra o swipe verso destra.
- **Puntini in basso:** vai a una pagina qualsiasi.
- **Tasti:** `S` sottotitoli, `F` schermo intero, `G` sulla pagina 7 apre la galleria delle storie.
- **Galleria:** tutte e sei le storie, da far partire durante l'incontro. Partono senza audio; lo attivi
  dai comandi del video.
- **Link a una pagina:** `#s1` … `#s12` in fondo all'indirizzo aprono quella pagina.

## Registrare la voce e ritarare

1. Lancia `npm run render:draft` e `npm run srt`: hai il video di prova e il copione con i tempi
   (`out/showreel-16x9.srt`).
2. Registra in studio guardando la bozza: i sottotitoli fanno da gobbo. Una sola traccia lunga quanto il
   video, che parte insieme al video.
3. Se una battuta ti viene più lunga, allunga la sua `durata` in `storyboard.ts` e accorcia un'altra
   battuta: il totale deve restare 90 secondi (lo controlla `npm test`). Rifai la bozza e riascolta.
4. Salva la traccia come `media/voce.mp3`, lancia `npm run assets` e in `presentationConfig.ts` scrivi
   `voce: { file: 'assets/audio/voce.mp3', … }`. Con la voce, la musica si abbassa da sola.

## Prima del render finale

- [ ] `npm run check` non elenca niente «da completare» (oggi manca l'età).
- [ ] Le ipotesi sono confermate (`confermata: true` in `presentationConfig.ts`) oppure il testo è cambiato.
- [ ] Numero delle recensioni allineato a Google (`npm run check` avvisa se è diverso dal sito).
- [ ] Storie convertite (`npm run check` avvisa se mancano).
- [ ] Voce inserita e ascoltata sulla bozza.
- [ ] `npm test` verde.
- [ ] `npm run render`, poi guarda il video intero una volta, con l'audio.
- [ ] `npm run pack && npm run shots` per lo ZIP aggiornato.

## Com'è fatto

Ogni scena 3D è una funzione del tempo: il video lo fa avanzare fotogramma per fotogramma, la presentazione
lo fa scorrere e lo ferma a fine pagina. Tempi, camera, sottotitoli, navigazione e controlli sono funzioni
pure in `src/core/`, coperte dai test. Le scene stanno in `src/scenes/`, i pezzi 3D in `src/three/`,
la presentazione in `src/presenter/`, il video in `src/remotion/`.
