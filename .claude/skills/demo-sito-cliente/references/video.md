# Cosa si vede e si sente nel tutorial

Due spezzoni della stessa registrazione (5:00 e 6:12), in inglese, girata il 16 novembre 2026. L'autore gestisce MotionSites, quindi consiglia un prodotto suo. Il video sorgente ha dei tagli.

## Parte 1

| Tempo | Schermo | Cosa dice |
| --- | --- | --- |
| 0:00 | Siti animati: camerino virtuale, ritratto a particelle (Noa), abbigliamento sportivo (OVRA), avatar da vestire (VELL), negozio virtuale (TALUS) | Costruire e vendere siti animati, fatti con Claude. I clienti pagano ancora migliaia di dollari |
| 0:23 | TALUS: grucce che scorrono, scaffale borse, scheda prodotto | 3.000 dollari per un sito da 30 minuti, senza esperienza |
| 0:33 | VELL, OVRA | Ognuno nato da un solo prompt. Costruire non è più la parte difficile, vendere sì |
| 1:00 | Galleria MotionSites, scheda Loops Virtual Store, apertura in Studio | Oltre 500 siti. Scegli un design, poi copia il prompt, copia il codice o modificalo in Studio. 90% gratis |
| 1:37 | recent.design, filtro Web | Il passo più importante è la nicchia. Senza, l'AI fa siti generici |
| 2:07 | recent.design | Ristoranti, immobiliari, coach, negozi locali. Meglio un settore che conosci |
| 2:21 | recent.design | Chiedi a Claude 20 attività per città e settore. Scegli qualcosa che altri non hanno cercato |
| 2:42 | land-book.com | Cartelle di design per ispirarsi se vuoi un lavoro su misura |
| 2:58 | Landbook | Non partire da zero: scegli un design, ritoccalo, registra un video veloce, mandalo |
| 3:14 | MotionSites, filtro Ecommerce, ricerca «shop» | 21st.dev per i componenti, MotionSites per i siti interi |
| 3:55 | Scheda Virtual Fitting, Copy prompt, Try it in Studio | Puoi portare il prompt in Claude o usare lo Studio, che è più veloce |
| 4:07 | nike.com, link incollato in Studio | Nel caso normale mandi il link del cliente e chiedi di riscrivere testi e colori. Con Nike no: è protetto, usa screenshot |

## Parte 2

| Tempo | Schermo | Cosa dice o fa |
| --- | --- | --- |
| 0:00 | Screenshot di tre giacche da nike.com, trascinato in chat | Primo prompt: persona e vestiti |
| 0:30 | App Claude, prompt dettato a voce | Mentre l'AI lavora, crea la proposta in PDF da mandare con la demo |
| 0:45 | Diapositiva 2 di 9, «Pick a niche and land the client» | Scegli una nicchia. Le agenzie che fanno tutto non somigliano a nessuno. Trova 20 attività con siti vecchi, manda a ognuna un video di 30 secondi del loro sito rifatto |
| 1:10 | Camerino con il modello originale | Secondo lui funziona per uno, due, forse tre anni, poi i clienti useranno da soli questi strumenti |
| 1:45 | Modella e giacche nuove (versione 6) | Il risultato è quello voluto. Lo sfondo però stona |
| 2:14 | Sfondo grigio freddo (versione 7) | Le categorie non fanno ancora niente |
| 2:34 | Screenshot di scarpe e borse | Terzo prompt: categorie collegate ai prodotti |
| 3:10 | Pantaloni, giacche, scarpe, accessori funzionanti (versione 9) | Qualche borsa è da correggere, si chiede all'AI |
| 3:44 | Anteprima tablet e telefono | Funziona su tutti i dispositivi |
| 3:57 | Download code, file virtual-fitting-v9.html | Si scarica e si trascina nella scheda Code di Claude |
| 4:55 | Claude guida Chrome su vercel.com/new, carica il file, preme Deploy | Fa tutto lui, se gli dai il permesso |
| 5:30 | Vercel chiede un codice via email. Claude si ferma: i codici li deve mettere la persona | L'autore gli dice di aprire la posta e verificare |
| 5:50 | Deployed to Production, virtualfit-spatial-try-on.vercel.app | «Online sul nostro dominio» |

## Prompt originali

1. *Let's replace the person and the clothing to be this one.* (+ screenshot)
2. *The background of the page itself is a little different from the new clothing style, so please generate a new one to fit our style. Keep it empty, similar to what already exists, but change the style.*
3. *When I click on different elements, it should also update the product itself. So we have bottoms, outerwear, shoes, and accessories.* (+ due screenshot)
4. Proposta: *Create me a proposal for my client. This is his website. I already built him a demo website. Please include that there is just two revisions. Include the price. I'd price it around $3,000 for a redesign.*
5. Pubblicazione: *Open Vercel in my browser and upload this to Vercel, connect it to a random domain that you will buy at namecheap.com for my client, and also connect Supabase for database.*

## Come è fatto il camerino virtuale

Utile per rifare l'effetto senza il template:
- scena fissa: sfondo vuoto, scritta enorme semitrasparente dietro la persona, persona al centro
- una giostra di schede in vetro ai lati, più piccole e sfocate verso i bordi
- il cursore diventa un cerchio: «DRAG» sulla scena, «TRY ON» sulle schede
- clic su una scheda: cambia la foto della persona con una passata a righe orizzontali, e si aggiorna la barra prodotto in basso (nome, taglia, colore)
- in alto le categorie, a sinistra una barra di icone
- dietro ci sono immagini già pronte: un foglio con la persona in più abiti e uno con i capi ritagliati. Ogni prodotto nuovo richiede una foto nuova

Altri effetti mostrati: ritratto fatto di punti luminosi, foto che si compone a strisce, parole giganti che scorrono dietro una scheda, contatore di caricamento da 0 a 100, zoom della camera verso scaffali e grucce.

## Tempi e costi letti sullo schermo

- Dal clic su Copy prompt (timer 22:59) al sito online (48:51): circa 26 minuti, per una demo di una sola schermata.
- Tre richieste, nove versioni salvate.
- Piano visibile: Basic, 99 dollari al mese, con 120 dollari di uso AI compreso.
- Consumo da 62,17 a 63,94 dollari per le prime due richieste. La terza non si vede.

## Affermazioni controllate

| Dice | Cosa risulta |
| --- | --- |
| 3.000 dollari per 30 minuti, senza esperienza | Nessun cliente, contratto o pagamento mostrato. I 26 minuti coprono solo la demo |
| Un solo prompt per sito | Vero al massimo per i template. La demo ha richiesto tre giri e screenshot |
| Online sul nostro dominio | L'indirizzo è un sottodominio vercel.app. Acquisto su Namecheap e Supabase non si vedono |
| Funziona perfettamente su tutti i dispositivi | Provato solo nell'anteprima. Lui stesso ammette che il sito online va a scatti |
| 90% dei design gratis, da vendere ai clienti | Non verificato: le condizioni di MotionSites non erano raggiungibili. Da leggere prima di vendere |
| L'AI può parlare con i tuoi clienti | Solo detto. I messaggi li approva sempre una persona |

Piano Hobby di Vercel, solo uso personale o non commerciale: https://vercel.com/legal/terms (dicembre 2026).
