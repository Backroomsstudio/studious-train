# Reel verticale 9:16 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Un video 1080×1920 da 60 s, 30 momenti da 2 s, con riprese vere del sito, storie, risultati, lead magnet, dirette, effetti visivi e sonori e sottotitoli in stile Apple Music.

**Architecture:** Nuova composizione Remotion `Verticale` nel progetto `showreel/`. Tutto è funzione pura di `t`: `src/reel/` contiene scaletta, tempi e parole (testati); `src/three/reel/` il kit visivo (fondo shader, particelle, scie, testo 3D, postprocessing); `src/reel/scene/` le 9 sezioni. Riprese del sito con Playwright a orologio controllato; effetti sonori sintetizzati in TypeScript e scritti in WAV.

**Tech Stack:** Remotion 4.0.550, React Three Fiber 9, three 0.187, `@react-three/postprocessing`, `opentype.js`, `@fontsource/inter`, Playwright (preinstallato), Vitest.

**Spec:** `docs/superpowers/specs/2026-12-16-reel-verticale-design.md`

## Global Constraints

- Tutti i testi a schermo passano `copyViolations` (niente trattini lunghi, «non … ma …», nomi di strumenti); i titoli senza due punti; niente elenchi di tre aggettivi.
- Nessuna promessa a chi guarda: vietate le parole «garantit», «otterrai», «avrai», «più clienti», «più follower», «più prenotazioni».
- Numeri: «400 follower in 3 mesi», «Sold out ogni settimana» (parole di Luca); voto e recensioni da `src/reel/datiSito.json`. Etichetta «Risultati di Backrooms Studio» nella sezione dei risultati.
- Riprese: solo richieste GET verso backroomsstudio.it; tutte le altre vengono annullate.
- Griglia: 30 momenti × 2 s = 60 s, 30 fps, 1800 fotogrammi.
- Sottotitoli: Inter 800, allineati a sinistra, x ≥ 72, larghezza ≤ 880 px, fondo del testo sopra y 1560 (zona dei comandi di Instagram libera); al massimo 2 righe.
- Commit: titolo che finisce con `[skip netlify]`, trailer `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` e `Claude-Session: https://claude.ai/code/session_0162f1V7yThQSeWQfPbYbJJZ`. Non toccare `sito-online/`, `app/`, `components/`, `lib/`.
- File sorgente sotto le 800 righe, niente `console.log` nel codice delle scene.

## Review Focus

1. Riprese mancanti (`npm run riprese` mai lanciato): il render non deve fermarsi; le scene mostrano un fondo al posto della ripresa (stesso difetto corretto il 16 dicembre per le storie).
2. Momento letto esattamente al confine (t = 2,0; t = 60): deve dare il momento successivo, e l'ultimo a t ≥ 60.
3. Riga di sottotitolo troppo lunga per due righe alla dimensione scelta.
4. Il sito cambia la scritta «5,0 · 70 recensioni»: il lettore restituisce `null` e restano i valori salvati.
5. Somma di musica ed effetti sonori che satura: picco finale sotto −1 dBFS.

---

### Task 1: Scaletta, tempi e parole del reel

**Files:**
- Create: `src/reel/reel.ts`, `src/reel/tempo.ts`, `src/reel/parole.ts`, `src/reel/datiSito.json`
- Test: `src/reel/reel.test.ts`, `src/reel/tempo.test.ts`, `src/reel/parole.test.ts`
- Modify: `vite.config.ts` (coverage include `src/reel/**/*.ts`)

**Interfaces:**
- Produces: `type SfxId = 'whoosh'|'swoosh'|'impatto'|'sub'|'salita'|'click'|'tic'|'glitch'|'timbro'|'scintille'|'pop'|'ding'`; `type Momento = { n: number; sezione: SezioneId; riga: string; sfx: SfxId[] }`; `MOMENTI: Momento[]` (30); `SEZIONI: {id, etichetta}[]`; `DURATA_MOMENTO = 2`; `DURATA_REEL = 60`; `momentoA(t): { indice: number; lt: number; p: number }`; `inizioSezione(id): number`; `paroleTemporizzate(riga, inizio, durata): {parola, inizio}[]`; `statoRiga(t): { indice: number; parole: {parola: string; accesa: number}[]; uscita: number }`.

- [ ] **Step 1: test** — `MOMENTI.length === 30`, numerati 1..30; `momentoA(0).indice === 0`, `momentoA(1.999).indice === 0`, `momentoA(2).indice === 1`, `momentoA(60).indice === 29` con `p === 1`, `momentoA(-1).indice === 0`; ogni riga `copyViolations(riga) == []`, senza parole vietate, ≤ 46 caratteri; ogni `sfx` non vuoto; `paroleTemporizzate('a bb ccc', 4, 2)` crescente, prima parola a 4, ultima prima di 4 + 1,6; `statoRiga(t)` a metà della prima parola dà `accesa` tra 0 e 1; `datiSito.json` ha `voto` e `recensioni`.
- [ ] **Step 2:** `npx vitest run src/reel` → FAIL (moduli mancanti).
- [ ] **Step 3:** implementa. Parole distribuite in proporzione alla lunghezza dentro i primi 1,6 s del momento.
- [ ] **Step 4:** `npx vitest run src/reel` → PASS.
- [ ] **Step 5:** commit `feat(showreel): scaletta, tempi e parole del reel verticale [skip netlify]`.

### Task 2: Effetti sonori in codice

**Files:**
- Create: `src/sfx/synth.ts`, `src/sfx/synth.test.ts`, `scripts/sfx.ts`
- Modify: `package.json` (`"sfx": "tsx scripts/sfx.ts"`)

**Interfaces:**
- Consumes: `SfxId` (Task 1).
- Produces: `SR = 48000`; `genera(id: SfxId, seme?: number): Float32Array`; `wav(canali: Float32Array[], sr: number): Uint8Array`; file `public/assets/sfx/<id>.wav`.

- [ ] **Step 1: test** — `wav` scrive RIFF/WAVE, `fmt ` PCM 16 bit, frequenza e dimensione giuste; per ogni `SfxId`: lunghezza > 0, picco tra 0,5 e 1, RMS > 0,01, primi e ultimi 32 campioni sotto 0,05 in valore assoluto, stesso seme stesso risultato.
- [ ] **Step 2:** `npx vitest run src/sfx` → FAIL.
- [ ] **Step 3:** implementa con PRNG a seme, rumore, filtro biquadratico, inviluppi; un generatore per suono.
- [ ] **Step 4:** `npx vitest run src/sfx` → PASS; `npm run sfx` → 12 file WAV.
- [ ] **Step 5:** commit `feat(showreel): effetti sonori sintetizzati per il reel [skip netlify]`.

### Task 3: Riprese del sito

**Files:**
- Create: `scripts/riprese.mjs`, `src/reel/datiSito.ts`, `src/reel/datiSito.test.ts`
- Modify: `package.json` (`"riprese": "node scripts/riprese.mjs"`)

**Interfaces:**
- Produces: `leggiVoto(testo: string): { voto: string; recensioni: number } | null`; file in `public/assets/reel/`: `home.mp4` (4 s), `tour.mp4` (8 s: ingresso, tappa dopo, cambio LED), `prenota.jpg`, `calendario.jpg`, `pacchetto.jpg`, `pass.jpg`, `landing-voce.jpg`, `landing-mix.jpg`, `landing-produzione.jpg`, `recensioni.jpg`; aggiorna `src/reel/datiSito.json`.

- [ ] **Step 1: test** — `leggiVoto('★★★★★ 5,0 · 70 recensioni')` → `{voto:'5,0', recensioni:70}`; testo senza numeri → `null`.
- [ ] **Step 2:** FAIL, poi implementa `leggiVoto`, poi PASS.
- [ ] **Step 3:** script: viewport 390×844, scala 2, `page.clock.install()`, fotogrammi a passi di 1000/30 ms, codifica con `npx remotion ffmpeg` (libx264, 30 fps); salta i file già presenti senza `--forza`.
- [ ] **Step 4:** `npm run riprese` → file presenti; `ffprobe` di `tour.mp4` 8 s; foglio di controllo a occhio.
- [ ] **Step 5:** commit `feat(showreel): riprese del sito vero per il reel [skip netlify]`.

### Task 4: Kit visivo del reel

**Files:**
- Create: `src/three/glifi.ts`, `src/three/glifi.test.ts`, `src/three/reel/{Sfondo,Particelle,Scie,Testo3D,Effetti,Oggetti}.tsx`, `src/three/reel/preloadReel.ts`
- Modify: `package.json` (dipendenze `@react-three/postprocessing`, `postprocessing`, `opentype.js`, `@fontsource/inter`)

**Interfaces:**
- Produces: `comandiInForme(comandi): THREE.Shape[]` (pura, buchi riconosciuti); `<Testo3D testo size profondita colore />`; `<Sfondo t battito />`; `<Particelle t seme raduna? />`; `<Scie t />`; `<Effetti colpo />` (bagliore, separazione dei colori pilotata da `colpo` 0..1, grana, vignettatura); `<Stella3D>`, `<Timbro>`, `<Microfono>`; `preloadReel(resolve)` che non fallisce se mancano le riprese.

- [ ] **Step 1: test** — quadrato → 1 forma senza buchi; quadrato con quadrato interno di verso opposto → 1 forma con 1 buco.
- [ ] **Step 2:** FAIL → implementa → PASS.
- [ ] **Step 3:** componenti; fotogramma di prova con `remotion still` a 1080×1920 con `--gl=swangle`: se il postprocessing non rende, ripiego su un passaggio shader proprio (ruling).
- [ ] **Step 4:** `npx tsc --noEmit` pulito; controllo a occhio del fotogramma.
- [ ] **Step 5:** commit `feat(showreel): kit visivo del reel (shader, particelle, testo 3D, effetti) [skip netlify]`.

### Task 5: Scene, sottotitoli e audio

**Files:**
- Create: `src/reel/scene/{Apertura,Sito,Prenota,Storie,Risultati,Lead,Dirette,PerTe,Chiusura}.tsx`, `src/reel/scene/Regia.tsx` (camera e scelta sezione), `src/reel/Sottotitoli.tsx`, `src/reel/Hud.tsx`, `src/remotion/Reel.tsx`
- Modify: `src/remotion/Root.tsx` (composizione `Verticale` 1080×1920, 1800 fotogrammi), `scripts/stills.mjs` (`--comp`)

**Interfaces:**
- Consumes: Task 1–4.

- [ ] **Step 1:** scene e composizione; effetti sonori come `Sequence` + `Html5Audio` a ogni momento; musica da 16 s con dissolvenze.
- [ ] **Step 2:** fotogrammi a metà di ogni momento (30) e foglio di controllo: testi leggibili, niente tagli, sottotitoli nella zona giusta.
- [ ] **Step 3:** fotogramma con `public/assets/reel` spostata: il render non si ferma (Review Focus 1).
- [ ] **Step 4:** `npx tsc --noEmit`, `npx vitest run` verdi.
- [ ] **Step 5:** commit `feat(showreel): reel verticale 9:16 con scene, sottotitoli e suoni [skip netlify]`.

### Task 6: Render e consegna

**Files:**
- Modify: `package.json` (`"render:reel"`), `README.md`, spec §(stato)

- [ ] **Step 1:** `npm run render:reel` → `out/reel-9x16.mp4`; `ffprobe`: 1080×1920, 60 s, 1800 fotogrammi, audio presente.
- [ ] **Step 2:** `volumedetect` → picco ≤ −1 dB (Review Focus 5), altrimenti abbassa gli effetti e rifai.
- [ ] **Step 3:** foglio di controllo di 30 fotogrammi dal file finale.
- [ ] **Step 4:** README (comandi `riprese`, `sfx`, `render:reel`), commit `docs(showreel): reel verticale nel README [skip netlify]`, push.
