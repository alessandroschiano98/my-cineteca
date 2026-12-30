# VISIOLOGY

Archivio personale in React. Film con brevi trame conservati in `src/data/catalog.json`.

## Aprire il sito

Dalla cartella del progetto esegui `npm run dev` e apri l'indirizzo mostrato.
Per aggiungere film apri lo stesso indirizzo con `/?gestione` (di solito http://127.0.0.1:5173/?gestione), poi premi **Aggiungi film**.
Compila titolo, anno, genere, regista e breve trama; cast e locandina sono facoltativi. Il modulo suggerisce i titoli già presenti e impedisce duplicati con lo stesso titolo normalizzato e anno. Un remake con anno diverso resta consentito.
Il salvataggio aggiorna il catalogo su disco; non dipende dalla memoria del browser. Non aprire più moduli di gestione contemporaneamente.

## Aggiornamenti con Codex

Chiedi di cercare o aggiungere un film indicando questa cartella. La fonte aggiornata è `src/data/catalog.json`; i vecchi file per genere sono conservati come riferimento e non alimentano più il sito. Le traduzioni dei generi sono in `src/App.jsx`.

## Versione pubblica

`npm run build` genera `dist/`, pronta per l'hosting statico esistente. Gli aggiornamenti locali diventano visibili online dopo una nuova pubblicazione. La gestione è disponibile solo nel server di sviluppo locale: la versione pubblica non include un endpoint di scrittura. Non esporre il server di sviluppo a internet. Per gestire i film direttamente online servirà un servizio con accesso autenticato.

Ricerca per titolo, regista e cast; filtri per genere e decennio; ordinamento alfabetico, anno e ultimi aggiunti; vista griglia/elenco; schede film; scelta casuale. La data degli inserimenti precedenti non è nota: a parità di data si usa l'ordine alfabetico. Le locandine e i font provengono da servizi esterni; se una locandina manca, viene mostrata una copertina tipografica.

## Serie TV

La collezione TV è in src/data/series.json, separata da quella dei film. Ogni serie conta una sola volta nelle classifiche, anche se sono registrate più stagioni. watchedSeasons indica solo le stagioni confermate; null significa che il numero non è stato specificato. Per le antologie, seasons contiene i titoli e i cast delle stagioni viste. Le pagine degli attori TV e le classifiche si aggiornano dal catalogo, escludendo i ruoli di sola voce. Schede e locandine: TVmaze; trame originali in italiano.


## Foto degli attori

I ritratti condivisi tra film e serie TV sono in `src/data/actor-photos.json`, indicizzati con `personKey`. Ogni foto conserva il collegamento alla fonte (con autore e licenza su Wikimedia Commons, oppure TVmaze). Le foto vengono caricate solo nella sezione attori; le immagini negli elenchi usano il caricamento differito. In caso di foto assente o non disponibile vengono mostrate le iniziali.

Per aggiornare i dati: `python scripts/update-actor-photos.py` (Python 3, accesso a Internet, nessuna chiave API). Lo script conserva i ritratti già salvati e accetta solo nomi corrispondenti al catalogo. Dopo un aggiornamento controllare i nuovi abbinamenti prima di pubblicare.


## Marchio

Il nome pubblico è VISIOLOGY. Il logo vettoriale `public/visiology-wordmark.svg` usa l’occhio originale al posto della prima O; la favicon conserva lo stesso occhio. Per rigenerarlo su Windows: `powershell -File scripts/build-wordmark.ps1` (Arial Nova Bold).


## Introduzione cinematografica

L’intro dura 3,9 secondi e appare una volta per sessione della scheda. Mostra solo il logo e i suoi effetti su fondo scuro. Si può saltare con Esc; il comando “Salta intro” appare solo quando raggiunto con Tab. È disattivata quando è attiva la preferenza di sistema per il movimento ridotto e durante la gestione locale. Il catalogo si carica in parallelo; il focus e lo scorrimento vengono ripristinati all’uscita. Nessun audio.

Per rivederla: aggiungere `?intro=1` all’indirizzo. I tempi e gli effetti sono in `src/CinemaIntro.jsx` e `src/style/CinemaIntro.css`. L’occhio viene ritagliato dallo stesso SVG del logo, senza scaricare un’immagine aggiuntiva.
