---
name: demo-sito-cliente
description: "Usala per vendere siti web alle attività: scegliere una nicchia, trovare attività con il sito vecchio, rifarne uno in fretta da un design già pronto, preparare video dimostrativo e proposta, mettere online. Anche per richieste come rifare il sito di un cliente, preparare una demo da mostrare a una attività, fare un redesign veloce o un sito animato da un template."
---

# Demo di sito per un cliente

Metodo ricavato da un tutorial in due parti su MotionSites Studio e Claude. L'idea: costruire non è più la parte difficile, quindi il tempo va su nicchia, demo e proposta. Si mostra al titolare il suo sito già rifatto, invece di descriverglielo.

Cronologia, prompt originali, strumenti e affermazioni controllate: [references/video.md](references/video.md). Leggilo quando servono i dettagli o quando qualcuno chiede cosa dice il video.

## Quale skill usare

| Serve | Skill |
| --- | --- |
| Demo veloce da un design pronto | questa |
| Ambiente 3D o prenotazione su misura | siti-3d-attivita |
| Marchio, pacchetti, prezzi e chi firma il lavoro | brand-kit-attivita-locali |
| Lista contatti e primo messaggio | sellbird |

Se una di queste non è installata, applica solo i passi qui sotto e chiedi all'utente prezzo e firma.

## Procedura

### 1. Nicchia
Una sola, tenuta per un po': ristoranti, immobiliari, coach, negozi locali o un settore che l'utente conosce già. Chi fa tutto non resta in mente a nessuno, e senza nicchia l'AI produce siti generici.

### 2. Venti attività con il sito vecchio
Cerca per città e settore. Per ognuna: nome, sito, difetto visibile con uno screenshot, contatto professionale pubblico, fonte. Apri davvero ogni sito prima di metterlo in lista. Le attività non verificate restano fuori.

### 3. Design di partenza
Mai da pagina bianca. Proponi 2 o 3 design della nicchia e fai scegliere.
- MotionSites: siti interi, filtri per categoria. Dalla scheda: Copy prompt, Copy HTML code, Edit in Studio.
- 21st.dev: singoli componenti.
- recent.design e Landbook: solo ispirazione, non si copiano.

Prima di usare un design in un lavoro da vendere, apri le condizioni del sito e annota se permettono l'uso per clienti.

### 4. Personalizzazione, una modifica per messaggio
Dai all'AI il link del sito del cliente oppure screenshot dei suoi prodotti. Guarda l'anteprima dopo ogni giro e poi passa al successivo:

1. **Soggetto**: «Sostituisci la persona e i prodotti con questi» + screenshot.
2. **Testi e colori**: riscritti dal sito del cliente, senza inventare niente.
3. **Sfondo**: «Lo sfondo stona con il nuovo stile. Generane uno nuovo, vuoto e con la stessa inquadratura, ma cambia lo stile.»
4. **Interazioni**: «Quando clicco una categoria deve cambiare anche il prodotto. Le categorie sono A, B, C, D» + uno screenshot per categoria.
5. **Ritocchi**: leggi le note finali dell'AI. Dice cosa ha tolto e cosa non ha potuto controllare.

Scrivi l'elenco completo delle categorie: nel video ne è stata nominata una in meno e l'AI ha cancellato il pulsante.

### 5. Proposta, mentre l'AI lavora
Un PDF breve con queste voci, tutte presenti:
- il sito di oggi e la demo, affiancati
- cosa è compreso e cosa no
- **due revisioni comprese**, e quanto costa una in più
- prezzo dal listino dell'utente (i 3.000 dollari del video sono il prezzo dell'autore)
- tempi, pagamento, chi paga dominio e hosting
- scadenza dell'offerta e contatti

### 6. Video da 30 secondi
Registrazione dello schermo, verticale se va su WhatsApp:
- 0-5 s: il sito attuale, con il difetto che si vede
- 5-22 s: la demo, con l'interazione più forte usata dal vivo
- 22-30 s: la versione da telefono e una domanda facile, tipo «Le va se passo dieci minuti a mostrargliela?»

### 7. Contatto
Una persona alla volta. Prima visita, telefonata o conoscenza comune. In Italia le email pubblicitarie richiedono in genere il consenso, anche verso le aziende: niente invio a freddo ai venti nomi. Mostra testo e destinatario all'utente e aspetta il sì.

### 8. Online, dopo la firma
1. Prova computer, tablet e telefono in anteprima, poi su un telefono vero.
2. Scarica il codice (Download code, un solo file HTML).
3. In Claude Code trascina il file e chiedi: pubblicazione su Vercel, dominio del cliente, database solo se il sito salva dati.
4. Apri il link finale e rifai il percorso completo.

Codici di verifica, password e pagamenti li fa l'utente. Prima di comprare un dominio mostra nome esatto e prezzo totale e aspetta il sì. Il dominio va intestato al cliente. Il piano Hobby di Vercel vale solo per uso personale o non commerciale: per un cliente che paga serve il piano a pagamento.

## Regole ferme

- Loghi, foto e testi del cliente nella demo restano in una anteprima privata con scritto «proposta non ufficiale», finché il cliente non approva. Mai marchi di terzi.
- Persone generate dall'AI: al posto di quelle vere solo per la demo, e dichiarate al cliente.
- Un sito fermo non incassa: carrello, taglie e «Aggiungi» di un template sono scena finché non sono collegati. Scrivilo nella proposta.
- Si vende il risultato: sito rifatto, tempi, assistenza. Se il cliente chiede come è fatto, si risponde la verità.
- Niente promesse di vendite o clienti in più.

## Errori comuni

| Errore | Rimedio |
| --- | --- |
| Cinque modifiche in un messaggio | Una per volta, con anteprima in mezzo |
| Chiedere «un sito e-commerce» da zero | Design scelto + materiale del cliente |
| Demo perfetta, nessuna proposta | La proposta si scrive mentre l'AI lavora |
| «Online sul dominio» con un link vercel.app | Il dominio si collega a parte: verifica l'indirizzo finale |
| Prodotti tagliati o fuori scala | Prova ogni categoria e di' all'AI quale correggere |

## Consegna in chat

Link o file della demo, PDF della proposta, scaletta del video, messaggio pronto. Poi cosa è stato provato, cosa no e la prossima azione dell'utente.
