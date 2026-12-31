<p align="center">
  <img src="public/theme/morcarquest/ui/logo.svg" alt="Logo di MorcarQuest" width="200">
</p>

# MorcarQuest

[English](README.md)

App per giocare a **HeroQuest senza Master**: tiene la plancia, rivela stanze, mostri, porte e trappole man mano che gli eroi esplorano, legge i testi della missione, tira i dadi. Include le missioni del libro base, della Rocca di Kellar e del Ritorno del Signore degli Stregoni e dell'Orda degli Ogre, e un editor per crearne di proprie.

È un aiuto al gioco da tavolo, non un videogioco: miniature, carte, punti degli eroi, combattimenti e movimento restano al tavolo.

Progetto amatoriale non ufficiale. HeroQuest è un marchio di Hasbro.

## Indice

- [Avvio](#avvio)
- [Schermata iniziale](#schermata-iniziale)
- [In partita](#in-partita)
- [Impostazioni](#impostazioni)
- [Le missioni](#le-missioni)
- [Editor](#editor)
- [Eroi e mostri](#eroi-e-mostri)
- [Salvataggi](#salvataggi)
- [Formato delle missioni](#formato-delle-missioni)
- [Sviluppo](#sviluppo)
- [Limiti noti](#limiti-noti)

## Avvio

Serve Node.js recente (sviluppata con Node 26).

    npm install
    npm run dev       # server di sviluppo
    npm run build     # controllo dei tipi e build in dist/

`dist/` è un sito statico, senza server né database: si può pubblicare anche in una sottocartella. Aprire `index.html` direttamente dal disco non funziona.

## Schermata iniziale

1. **Missione**: logo e pulsante della missione, che apre l'elenco con ricerca per titolo e filtri per libro (partita salvata, base, La Rocca di Kellar, Il ritorno del Signore degli Stregoni, L'Orda degli Ogre, le tue). Sotto c'è la descrizione. Da qui puoi importare una missione `.json` (anche nel formato della vecchia app), eliminare una tua o cancellare il salvataggio.
2. **Eroi**: **Inizia** porta alla scelta di 1–5 eroi (nome, classe, ritratto, anche da foto). **Inizia la missione** avvia la partita; se ce n'è già una salvata chiede conferma.

Nella schermata degli eroi scegli anche la difficoltà. Viene ricordata per missione, salvata con la partita. Nella schermata principale si vede solo sulla partita salvata.

| Difficoltà | Punti Corpo dei nemici (boss compresi) |
|---|---|
| Facile | 1 |
| Classica | Quelli delle statistiche |
| Difficile | Quelli delle statistiche + 1 |

Con la partita salvata selezionata, **Inizia** la riprende.

La barra in alto porta a home, partita in corso ed editor, accende o spegne la musica e apre le impostazioni, dove c'è anche lo schermo intero.

## In partita

### Turni

Gli eroi giocano in ordine, poi Morcar (il Master). **Passa turno** passa al successivo e salta i morti. Il teschio accanto a un eroe lo segna come morto, il cuore lo riporta in vita.

### Movimento

Trascina un eroe o un mostro, oppure toccalo e poi tocca la destinazione. La casella deve essere scoperta e libera (niente mobili, blocchi, mostri o altri eroi; le scale sì). L'app **non** controlla la distanza né il percorso: conta le caselle al tavolo.

### Esplorazione

- **Porte**: si aprono toccandole, solo con l'eroe di turno su una delle due caselle accanto. Una porta chiusa a chiave chiede se potete aprirla.
- **Corridoi**: le frecce verdi estendono la vista in linea retta; un blocco la ferma. Nel corridoio largo si scoprono entrambe le file.
- **Botole, tunnel di ghiaccio, scale a chiocciola collegate**: l'eroe che vi arriva passa sul gemello, che viene scoperto. Danni e fine turno si applicano a mano; i mostri si spostano trascinandoli.
- **Ingressi**: nelle missioni su mappe collegate le icone verdi a forma di porta sul bordo scoprono il punto da cui gli eroi rientrano.
- **Testi**: stanze, caselle, ricerche e sconfitte mostrano il loro testo in una finestra.
- **Diario**: mostra le ultime 5 voci; il pulsante di espansione apre l'elenco completo con data, ora e, sotto le icone, il testo per esteso di finestre e azioni. Le azioni sono disegnate con icone e ritratti (le parole compaiono passandoci sopra). Registra ogni mossa (spostamenti, porte, ricerche, punti, dadi) e ogni messaggio, con le risposte date.

### Azioni di ricerca

Ogni eroe ha **una** ricerca per turno fra queste tre. L'app chiede prima se ci sono mostri in vista: in tal caso non si cerca.

| Azione | Effetto |
|---|---|
| Cerca tesori | Trova i tesori della missione nella stanza dell'eroe o nel corridoio in vista; in una stanza senza nulla invita a pescare una carta |
| Cerca trappole | Mostra le trappole nella stanza o nel tratto di corridoio dell'eroe e segnala forzieri e mobili trappola |
| Cerca passaggi segreti | Mostra le porte segrete della zona. Restano chiuse finché un eroe accanto non le apre |

In corridoio, prima di ogni ricerca l'eroe guarda in tutte le direzioni e le caselle in vista vengono scoperte.

### Mostri

- Il pulsante **?** apre le statistiche di tutti i mostri base, alla difficoltà della missione; si può cambiare filtro.
- Il **blocco note** (tra le ricerche e **Completa missione**) è libero: resta salvato anche da una missione all'altra.
- Il riquadro dei mostri elenca i tipi in vista, più il mostro errante (icona zampa), con accanto il pulsante per farlo comparire.
- Nel turno di Morcar, toccare un mostro in elenco annuncia il suo attacco a un eroe.
- **+** aggiunge un mostro su una casella libera.
- Selezionando un mostro compare la sua scheda con Punti Corpo e Mente; il cestino sulla scheda lo elimina. A 0 Punti Corpo esce dalla plancia.
- Boss e personaggi hanno sempre la scheda visibile. Con un boss in vista cambia la musica.
- **Mostro errante** (quando esce la carta): compare accanto all'eroe di turno e tira l'attacco. Se non c'è posto accanto, va il più vicino possibile nella stanza e non attacca.

### Dadi

Da 1 a 10, scelti con **−** e **+**, poi il pulsante col ritratto dell'eroe di turno e il dado, oppure quello con Morcar (per i mostri: nel diario risulta Morcar). La scopa toglie il risultato. Movimento: mostra anche la somma. Combattimento: 3 facce teschio, 2 scudo bianco, 1 scudo nero.

### Fine missione

Tocca le scale (o l'uscita, segnata sulla plancia) o il pulsante **Completa missione**: mostra il testo finale e chiude la partita.

## Impostazioni

| Opzione | Predefinito |
|---|---|
| Musica di sottofondo | attiva |
| Effetti sonori | attivi |
| Lettura vocale dei testi (usa la voce del browser) | spenta |
| Grafiche: **MorcarQuest** (tabellone, pedine, mobili, logo, icona della scheda e testata ridisegnati), **PixelatedQuest** (le stesse cose in pixel art 8-bit, già a colori) o **HeroQuest** (classiche). Ogni grafica ha i suoi suoni e le sue musiche | MorcarQuest |
| Colora icone: eroi rossi, mobili marroni, nemici verdi, porte grigie, trappole viola, PNG blu, blocchi ardesia, tessere verde acqua; le scale restano nere (le foto dei giocatori restano com'erano) | spenta |
| Lingua (bandiere italiana e inglese) | quella di sistema; inglese se non è l'italiano |

Il pulsante **Informazioni** mostra logo, versione, descrizione e autore; **Licenze** raccoglie avvertenze su marchi e materiali e le licenze del software usato. La lingua cambia interfaccia e testi delle missioni. I testi delle missioni ufficiali sono riscritti in entrambe le lingue, con i titoli originali.

Per tradurre una missione tua, apri l'editor e cambia lingua: i campi di testo scrivono la traduzione e mostrano sotto l'originale.

## Le missioni

Mappe e regole vengono dal libro delle missioni del gioco base; i testi italiani e inglesi sono riscritti, non copiati.

| N. | Titolo | Mostro errante | Regole speciali gestite dall'app |
|---|---|---|---|
| 1 | La Prova | Orco | Boss Verag; mummia guardiana |
| 2 | La Liberazione di Sir Ragnar | Orco | Sir Ragnar come alleato; l'allarme apre tutta la mappa; porta segreta; forziere trappola |
| 3 | Il Covo del Signore degli Orchi | Orco | Boss Ulag |
| 4 | L'Oro del Principe Magnus | Fimir | Boss Gulthor |
| 5 | Il Labirinto di Melar | Zombi | Porta dietro il trono scoperta solo cercando tesori; gargoyle di pietra |
| 6 | L'Eredità del Signore degli Orchi | Fimir | Partenza dalla cella; boss Grak |
| 7 | Il Mago Scomparso | Mummia | Guerrieri di pietra; Wardoz |
| 8 | Il Mago del Fuoco | Fimir | Boss Balur |
| 9 | Corsa contro il Tempo | Fimir | Partenza lontano dalle scale |
| 10 | Il Castello del Mistero | nessuno | Le porte teletrasportano con 2 dadi |
| 11 | Il Bastione del Terrore | Fimir | Gargoyle di pietra; guerriero con spada magica |
| 12 | Barak Tor, il Tumulo del Signore dei Negromanti | Scheletro | Porte finte; Signore dei Negromanti |
| 13 | La Ricerca della Lama dello Spirito | Guerriero del Caos | |
| 14 | Ritorno a Barak Tor | Mummia | Signore dei Negromanti più forte |

Da applicare a mano (l'app mostra il testo): incantesimi dei boss, immunità ai colpi, equipaggiamento perso, oggetti trasportati, taglie e ricompense, massi e soffitti che crollano, una sola porta per turno nella 10.

Il libro base include anche la missione 0, "Il labirinto".

### La Rocca di Kellar

Dieci missioni. Partono da una porta sul bordo e finiscono a un'uscita (la 3 sulle scale). Mappe, mostri e PNG (Ograk, Petrokk, Gragor, Re scheletrici, guardiano della Rupe) sono nel gioco; le regole speciali (masso che rotola, rinforzi, mutaforma, botole collegate, Nube del Caos) compaiono come messaggi e si applicano a mano. Le scale decorative nei corridoi non sono disegnate.

### Il ritorno del Signore degli Stregoni

Dieci missioni. Mappe, mostri, lapidi e PNG (Cavalieri Fantasma, Bellthor, Skulmar, Guardiani del Giudizio, Kessandria, statue orchesche, Signore degli Stregoni) sono nel gioco. Le regole speciali (Stanza Girevole, Nebbia della Morte, porte che spariscono o ritornano, rinforzi sulle caselle X, immunità) compaiono come messaggi e si applicano a mano.

### L'Orda degli Ogre

Sette missioni. Ogre, trono, pozzi dell'oscurità, lame oscillanti e tessere pavimento (superficie, Fossa del Caos, ponte sul pozzo, sale decorate) usano le icone di HeroScribe. I Punti Corpo degli Ogre sono un'unica fila che si segna a mano: l'app la mostra quando li rivela. Le Porte di Pietra hanno il loro disegno e chiedono se avete fatto i 2 teschi; gli incantesimi mentali compaiono come messaggi.

### I Maghi di Morcar

Cinque missioni. I quattro Maghi (Zanwrath, Fanrax, Boroush, Grawshak) con le loro statistiche e le guardie d'élite sono nel gioco, con le trappole magiche (fuoco, uragano, teletrasporto) disegnate sul pavimento. Incantesimi, statua magica, oscurità e trappole magiche si applicano a mano seguendo i messaggi. La missione finale non ha scale: termina quando i quattro Maghi sono morti.

### L'Orrore Ghiacciato

Dieci missioni: tre in solitaria per il Barbaro, poi sei di gruppo più una doppia. La doppia (9 e 10) è divisa in due missioni collegate dalla scala: l'app non conserva punti e mostri uccisi passando dall'una all'altra, vanno segnati a mano. Orrore Ghiacciato, Yeti, orsi polari, Gremlin, mercenari, PNG (Krag, Gothar, Vilor, Kelvinos) e le tessere di ghiaccio sono nel gioco. Ghiaccio scivoloso, scivoli, tunnel, stanze gelate, crepacci, nebbia e trappole Mostro Errante compaiono come messaggi e si applicano a mano. L'ingaggio dei Mercenari non è gestito.

### Il Mago dello Specchio

Nove missioni: tre in solitaria per l'Elfo, poi cinque di gruppo più una doppia (9 e 10), unita in una sola: la metà destra del tabellone è la fortezza, la sinistra il Regno della Riflessione, che si scopre cercando il tesoro nella stanza dello specchio. Arcieri e guerrieri elfici, lupi giganti, Ogre, Sinestra, Tormuk, il Mastro Alchimista, i PNG (assistenti della Regina, Esploratore, Millandriell), specchi, santuario, sabbie mobili, botole collegate e saracinesche sono nel gioco. Botole, saracinesche, sabbie mobili, licantropia, incantesimi e trappole Mostro Errante compaiono come messaggi e si applicano a mano.

### La Compagnia della Morte

Quattro mappe collegate, divise in quattro missioni da giocare nell'ordine 1, 2, 4, 3 (la mappa 3 è il covo di Hinsgrim). Guerrieri della Compagnia e Guardia del Destino, Hinsgrim, Delzarron e lo spirito di Vadim Gorfell sono nel gioco; le quattro armi dei guerrieri sono assegnate a rotazione. La parata con un solo scudo nero, i templi, le trappole dei forzieri e gli incantesimi compaiono come messaggi. Le porte sul bordo, una volta scoperte, portano tutti gli Eroi nella mappa accanto. Tornando in una mappa restano esplorazione, porte, trappole e tesori già trovati; i mostri sono di nuovo al loro posto, come dice il libro. Il gruppo viaggia sempre unito.

Nell'editor lo strumento Partenza (bandierina) sceglie la casella da cui partono gli eroi, al posto della scala.

Nella lista delle missioni (home ed editor) una spunta verde segna quelle completate con «Completa missione»; il dato resta nel browser.

### L'Ascesa del Dio del Caos

Quattordici missioni in campagna, dall'isola di Nifon alla battaglia contro Grimdead. PNG: la principessa Miku e Lord Godor. Avversari con nome: Berag, il Capitano, Ginim, Borough (sano e ferito), Grimdead.

Regole da applicare a mano (la missione le mostra come messaggio): forzieri da trasportare (1), maledizione di Ginim (9), barriera magica (8), porte a senso unico e trasporto per eroe (7), immunità di Borough e Grimdead, sequenza degli artefatti per uccidere Grimdead (14). Nella 12 le porte teletrasportano: tocca la porta per tirare i dadi.

### Missioni indipendenti

24 missioni fuori dalle espansioni, in gran parte mini campagne: Gli Occhi del Caos (2), La Caccia alle Creature (3), Il Mago del Sonno (3), La Città degli Schiavi (5), Lord Kerg (3), più le missioni singole. Tra queste ce ne sono due in solitaria (Barbaro e Mago).

Mostri e PNG sono sul tabellone; le regole speciali compaiono come messaggi e si applicano a mano. Chiavi, oggetti portati da una missione all'altra e le zone all'aperto della Locanda del Caos non sono gestiti dall'app.


## Editor

- **A destra** della plancia: file (nuova, apri, salva, esporta, prova, aiuto) con in fondo il primo errore o la spunta verde, poi strumenti (seleziona, gomma, porta, porta segreta, tesoro, nuova creatura, ruota, annulla, ripeti, info), pezzi e proprietà.
- **Info missione** (ⓘ): nome, descrizione e mostro errante. È già aperta su una missione nuova.
- **Aiuto** (?): spiega ogni pulsante con esempi.
- **Pezzi**: mobili, blocchi, trappole, mostri, personaggi. I pezzi grandi si ruotano e non possono attraversare muri o sovrapporsi.
- **Trascinamento**: un pezzo dalla palette alla plancia, oppure pezzi e porte già messi. L'immagine segue il puntatore, il riquadro verde o rosso dice se si può lasciare lì.
- **Nuova creatura**: nome, immagine, movimento, attacco, difesa, Corpo, Mente; boss oppure personaggio alleato.
- **Testi**: descrizione, stanza scoperta, casella scoperta, ricerca, sconfitta (boss e personaggi), fine missione (scale).
- **Porte**: possono essere chiuse a chiave.
- **File**: nuova, apri (ufficiali o tue), importa, salva nelle mie missioni, esporta `.json`, prova.

Controlli prima di provare: nome presente, esattamente una scala, pezzi e porte in posizione valida, mostro errante valido.

| Tasto | Azione |
|---|---|
| R | Ruota |
| Canc / Backspace | Elimina la selezione |
| Esc | Torna alla selezione |
| Ctrl+Z | Annulla |
| Ctrl+Shift+Z / Ctrl+Y | Ripeti |

Punto di partenza diverso dalle scale, teletrasporti, porte finte o nascoste ed eventi speciali si impostano solo nel JSON. L'editor li conserva.

## Eroi e mostri

### Eroi

| Classe | Movimento (dadi) | Attacco | Difesa | Corpo | Mente |
|---|---|---|---|---|---|
| Barbaro | 2 | 3 | 2 | 8 | 2 |
| Nano | 2 | 2 | 2 | 7 | 3 |
| Elfo | 2 | 2 | 2 | 6 | 4 |
| Mago | 2 | 1 | 2 | 4 | 6 |
| Ladro | 2 | 2 | 2 | 4 | 6 |

Le abilità di classe sono solo indicate con un'icona.

### Mostri

| Mostro | Movimento | Attacco | Difesa | Corpo | Mente |
|---|---|---|---|---|---|
| Goblin | 10 | 2 | 1 | 1 | 1 |
| Orco | 8 | 3 | 2 | 1 | 2 |
| Fimir | 6 | 3 | 3 | 2 | 3 |
| Scheletro | 6 | 2 | 2 | 1 | 0 |
| Zombi | 5 | 2 | 3 | 1 | 0 |
| Mummia | 4 | 3 | 4 | 3 | 3 |
| Guerriero del Caos | 7 | 4 | 4 | 3 | 3 |
| Stregone del Caos | 7 | 4 | 4 | 3 | 3 |
| Gargoyle | 6 | 4 | 5 | 3 | 4 |

## Salvataggi

Tutto resta nel `localStorage` del browser: impostazioni, eroi, partita in corso, missioni salvate e bozza dell'editor. Cambiando browser o cancellando i dati si perde. Per conservare una missione usa **Esporta**. La partita in corso non si può esportare.

## Formato delle missioni

JSON, versione 2. La plancia ha 19 righe e 26 colonne; una casella è `"riga-colonna"` a partire da 1. Le stanze sono definite in `src/game/board.json`.

```json
{
  "version": 2,
  "name": "Esempio",
  "description": "Testo letto all'inizio.",
  "wandering": "orc",
  "pieces": [
    { "id": "p1", "type": "stairs", "at": "2-2", "rot": 90 },
    { "id": "p2", "type": "orc", "at": "4-4", "rot": 0 }
  ],
  "doors": [{ "a": "3-5", "b": "3-6" }],
  "searches": ["4-5"],
  "events": { "find@4-5": [{ "type": "message", "text": "25 monete d'oro." }] },
  "roomTexts": { "A": "La stanza è fredda." },
  "custom": {}
}
```

| Campo | Contenuto |
|---|---|
| `wandering` | Tipo di mostro errante; `""` se non c'è |
| `lang` | Opzionale: lingua dei testi, `it` (predefinita) o `en` |
| `translations` | Opzionale: `{ "en": { "testo originale": "translation" } }` |
| `start` | Opzionale: casella di partenza, se diversa dalle scale |
| `starts` | Opzionale: una casella di partenza per eroe; le prime quattro sono estratte a sorte, la quinta va al quinto eroe |
| `exit` | Opzionale: casella d'uscita, per le missioni che non finiscono sulle scale |
| `teleports` | Opzionale: da totale dei 2 dadi (`"2"`…`"12"`) a casella |
| `pieces` | `at` è la casella in alto a sinistra; `rot` è 0, 90, 180 o 270 |
| `doors` | Lato fra due caselle. Opzioni: `secret`, `locked`, `fake`, `hidden` (porta segreta che nessuna ricerca trova) |
| `searches` | Caselle con un tesoro da cercare |
| `events` | Chiave `evento@casella`; eventi `reveal`, `find`, `traps`, `defeated`, `end` |
| `custom` | Creature della missione: `kind` (`monster`/`npc`), `name`, `img`, `boss`, `move`, `atk`, `def`, `hp`, `mp`. Possono ridefinire un tipo standard |

Azioni di un evento: `{ "type": "message", "text": "…" }`, `{ "type": "revealDoor", "door": "8-5|8-6" }` (con `"open": true` la porta si apre anche), `{ "type": "revealAll" }`.

Tipi di pezzo:

- **Mostri**: `goblin`, `orc`, `fimir`, `skeleton`, `zombie`, `mummy`, `chaoswarrior`, `chaoswarlock`, `gargoyle`
- **Mobili**: `stairs`, `table`, `bookcase`, `cupboard`, `fireplace`, `weaponrack`, `tomb`, `torturetable`, `alchemistsbench`, `sorcererstable`, `gravestone`, `chest`, `throne`, `ogrethrone`
- **Tessere pavimento**: `surface`, `chaosroom`, `pitroom`, `battleroom`, `carpetroom`, `suneyeroom` (scrivile per prime, così le figure stanno sopra)
- **Blocchi**: `block`, `block2`
- **Trappole**: `pit`, `spear`, `rock`, `arrow`

## Sviluppo

Vue 3, Quasar 2, Vite, TypeScript, Pinia, vue-i18n, Vitest. Icone Material Design.

    npm test          # regole, missioni, convertitore
    npm run build

| Percorso | Contenuto |
|---|---|
| `src/game/` | Regole, formato, validazione e convertitore, senza interfaccia |
| `src/pages/` | Home, partita, editor |
| `src/missions/` | Le missioni: `base/` e una cartella per ogni espansione |
| `public/theme/<tema>/` | Tutto ciò che cambia con la grafica (`heroquest`, `morcarquest`, `pixelatedquest`): `img/` pedine, mobili, porte e tessere, `heroes/` ritratti, `sounds/` effetti e musiche, `ui/` tabellone, logo, favicon e sfondo. I nomi dei file sono uguali in tutti i temi |
| `public/` | Font e bandiere, comuni a tutti i temi |
| `tools/pixel-art/` | `node tools/pixel-art/gen.mjs` (serve Playwright) crea la grafica PixelatedQuest in `public/theme/pixelatedquest/` dai disegni Morcar |
| `tools/sounds/` | `node tools/sounds/gen.mjs` (serve ffmpeg) crea i suoni di MorcarQuest e PixelatedQuest |
| `tools/morcar-art/` | `node tools/morcar-art/gen.mjs` ridisegna la grafica MorcarQuest in `public/theme/morcarquest/` |
| `.github/workflows/version.yml` | Versionamento |

**Versione**: a ogni push su un branch una GitHub Action incrementa la patch in `package.json` con un nuovo commit. Dopo un push esegui `git pull` prima del commit successivo.

## Limiti noti

- Nessun controllo di distanza, percorso o linea di vista di attacchi e incantesimi.
- Carte, equipaggiamento, oro e punti degli eroi non sono gestiti.
- Incantesimi e disarmo delle trappole si risolvono al tavolo.
- Le statistiche dei mostri non sono state confrontate con lo schermo del Master ufficiale.
