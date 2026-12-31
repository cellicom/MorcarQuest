import { createI18n } from 'vue-i18n'

const it = {
  editor: 'Editor', settings: 'Impostazioni', close: 'Chiudi', fullscreen: 'Schermo intero', dead: 'Segna come morto', revive: 'Riporta in vita', players: 'Numero di eroi', quests: 'Missioni', skull: 'Teschio', whiteShield: 'Scudo bianco', blackShield: 'Scudo nero', home: 'Home', bgm: 'Musica di sottofondo', se: 'Effetti sonori', tts: 'Lettura vocale', language: 'Lingua', about: 'Informazioni',
  aboutText: 'Companion per giocare a HeroQuest senza Master: tiene la plancia, rivela stanze, mostri e trappole, legge i testi delle missioni e tira i dadi. Include un editor per creare le proprie missioni.',
  licenses: 'Licenze', legal: {
    title: 'Avvertenze', software: 'Software di terze parti',
    project: 'MorcarQuest è un progetto amatoriale, gratuito e non ufficiale, non affiliato né approvato da Hasbro, Avalon Hill, Milton Bradley, Games Workshop o Wizards of the Coast.',
    marks: 'HeroQuest è un marchio di Hasbro. Tutti i marchi citati appartengono ai rispettivi proprietari.',
    assets: 'Le immagini, i suoni, i font (HeroQuest e Caslon Antique) e le missioni della grafica HeroQuest e del gioco originale appartengono ai rispettivi autori e proprietari, e non sono coperti dalle licenze qui sotto. I testi delle missioni sono riscritti, non copiati.',
    heroscribe: 'Alcune pedine classiche vengono dal pacchetto di icone di HeroScribe: le icone di HeroQuest sono © Milton Bradley Co. e degli altri titolari.',
    own: 'I disegni di MorcarQuest e PixelatedQuest e i loro suoni sono realizzati per questo progetto.',
    warranty: 'L\'app è fornita così com\'è, senza alcuna garanzia.'
  },
  createdWith: 'Creato con', createdBy: 'da',
  mission: 'Missione', mine: 'mia', start: 'Inizia', resume: 'Riprendi partita', import: 'Importa file', delete: 'Elimina', heroes: 'Eroi', name: 'Nome', class: 'Classe', avatar: 'Ritratto',
  overwrite: 'La partita salvata verrà sostituita. Continuare?', confirmDelete: 'Eliminare "{name}"?', badFile: 'File non valido', subtitle: 'Un aiuto per giocare a HeroQuest senza Master', books: { base: 'La Tempesta Raccolta (base)', kellar: 'La Rocca di Kellar', witchlord: 'Il ritorno del Signore degli Stregoni', ogre: 'L\'Orda degli Ogre', wizards: 'I Maghi di Morcar', frozen: 'L\'Orrore Ghiacciato', mirror: 'Il Mago dello Specchio', company: 'La Compagnia della Morte', chaos: 'L\'Ascesa del Dio del Caos', solo: 'Missioni indipendenti', mine: 'Le mie missioni', saved: 'Partita salvata' }, searchQuest: 'Cerca per titolo', noQuestFound: 'Nessuna missione trovata', clearSave: 'Cancella salvataggio', back: 'Indietro', startMission: 'Inizia la missione', noTreasure: 'Nessun tesoro particolare: pescate una carta tesoro.', nothingHere: 'Non c\'è niente da trovare.', logged: { move: '{name}: da {from} a {to}', door: '{name} apre la porta {at}', reveal: '{name} guarda il corridoio da {at}', search: '{name}: {action}', add: '{name} messo in {at}', remove: '{name} eliminato', points: '{name}: {stat} {value}', dead: '{name} è morto', revive: '{name} torna in vita' }, replaceQuest: 'Hai già una missione "{name}". Sostituirla?', storageFull: 'Spazio esaurito: salvataggio non riuscito',
  classes: { barbarian: 'Barbaro', dwarf: 'Nano', elf: 'Elfo', wizard: 'Mago', thief: 'Ladro' },
  abilities: { 'defuse-traps': 'Disinnesca trappole', 'use-spells': 'Usa incantesimi', 'break-locks': 'Scassina', 'long-range': 'Tiro a distanza' },
  atk: 'att', def: 'dif', hp: 'pv', mp: 'pm', move: 'mov',
  notice: { start: 'Missione', room: 'Stanza scoperta', reveal: 'Scoperta', find: 'Ricerca', defeated: 'Sconfitto', end: 'Fine missione', attack: 'Attacco', turn: 'Turno', move: 'Mossa', dice: 'Dadi', message: 'Messaggio' },
  nextTurn: 'Passa turno', searchTreasure: 'Cerca tesori', roll: 'Lancia', clearDice: 'Pulisci i dadi', rollMorcar: 'Lancia per i mostri', morcar: 'Morcar', turnOf: 'Turno di {name}', wandering: 'Mostro errante', monsters: 'Mostri', attacks: '{name} attacca un eroe a caso tra quelli visibili',
  dice: 'Dadi', moveDice: 'Movimento', combatDice: 'Combattimento', log: 'Diario', fullLog: 'Tutto il diario', monsterStats: 'Statistiche dei mostri', notes: 'Blocco note', confirmTitle: 'Conferma', fallen: 'Morto', difficulty: 'Difficoltà', level: { easy: 'Facile', classic: 'Classica', hard: 'Difficile' }, levelHint: { easy: 'Tutti i nemici hanno 1 Punto Corpo.', classic: 'I nemici hanno i Punti Corpo delle statistiche.', hard: 'Tutti i nemici hanno 1 Punto Corpo in più.' }, anyMonster: 'Ci sono mostri in vista?', cannotSearch: 'Non puoi cercare con mostri in vista.',
  search: 'Cerca', searchTraps: 'Cerca trappole', noTraps: 'Non ci sono trappole.', trapsFound: 'Trappole trovate: {n}', trapsTitle: 'Trappole', finishQuest: 'Completa missione', kill: 'Elimina {name}', searchDoors: 'Cerca passaggi segreti', doorsTitle: 'Porte segrete', noDoors: 'Non ci sono porte segrete.', doorsFound: 'Porte segrete trovate: {n}. Restano chiuse finché un eroe accanto non le apre.', doorTitle: 'Porta', fakeDoor: 'È una porta finta: non si può aprire.', teleported: '{hero} attraversa la porta, tira {roll} e viene trasportato sulla casella {roll}.', teleportedOnto: '{hero} tira {roll} e piomba su una casella occupata: chi c\'era perde 1 Punto Corpo, tira 2 dadi rossi e si sposta.', noWanderingHere: 'In questa missione non ci sono mostri erranti.', moveNext: 'Sposta l\'eroe di turno accanto alla porta per aprirla.', wanderingCall: 'Mostro errante', addMonster: 'Aggiungi mostro', tapSquare: 'Tocca una casella libera: {name}', appears: '{monster} compare accanto a {hero} e attacca subito.', appearsNear: '{monster} compare il più vicino possibile a {hero}.', attackRoll: 'Teschi: {skulls} su {dice} dadi d\'attacco. {hero} si difende.', noRoom: 'Nessuna casella libera per il mostro.', lockedDoor: 'La porta è chiusa a chiave. Potete aprirla?', stoneDoor: 'Porta di pietra: per aprirla servono almeno 2 teschi. Ci siete riusciti?', art: 'Grafiche', color: 'Colora icone', completed: 'Completata', travel: 'Passa all\'altra mappa', travelAsk: 'Tutti gli Eroi passano a «{name}»?', finishAsk: 'Vuoi completare la missione?', yes: 'Sì', no: 'No', cancel: 'Annulla',
  ed: {
    info: 'Info missione', help: 'Aiuto', select: 'Seleziona e sposta', erase: 'Gomma', doors: 'Porte', doorKind: { wood: 'Porta di legno', stone: 'Porta di pietra', locked: 'Porta bloccata', secret: 'Porta nascosta', portcullis: 'Saracinesca' }, start: 'Partenza', searchTool: 'Tesoro', rotate: 'Ruota (R)', undo: 'Annulla', redo: 'Ripeti',
    new: 'Nuova', load: 'Apri', save: 'Salva nelle mie missioni', export: 'Esporta', test: 'Prova', saved: 'Missione salvata', replace: 'La bozza corrente verrà sostituita. Continuare?',
    furniture: 'Mobili', tile: 'Stanze e passaggi', block: 'Blocchi', trap: 'Trappole', monster: 'Mostri', npc: 'Personaggi', description: 'Descrizione', creature: 'Nuova creatura', isNpc: 'Personaggio (non nemico)', isBoss: 'Boss', portrait: 'Immagine',
    cell: 'Casella', room: 'Stanza', corridor: 'Corridoio', roomText: 'Testo quando si scopre la stanza', revealText: 'Testo quando si scopre la casella', findText: 'Testo quando si cerca qui', hasSearch: 'Tesoro da cercare', translating: 'Stai scrivendo la traduzione in italiano', defeatedText: 'Testo quando viene sconfitto', endText: 'Testo alla fine della missione', locked: 'Chiusa a chiave'
  },
  help: {
    title: 'Come funziona l\'editor', start: 'Per iniziare', files: 'File e prova', tools: 'Strumenti', pieces: 'Pezzi', more: 'Altro',
    example: { title: 'Esempio: la prima missione', text: '1) In Info scrivi nome e descrizione. 2) Scegli i mobili e metti la scala: è il punto di partenza degli eroi. 3) Nella scheda Porte scegli un tipo e clicca sul muro fra due stanze. 4) Scegli un Orco fra i mostri e clicca dentro una stanza. 5) Quando la spunta è verde premi Prova.' },
    drag: { title: 'Trascinare', text: 'Trascina un pezzo dall\'elenco alla plancia, oppure sposta pezzi e porte già messi. Il riquadro verde dice che puoi lasciarlo lì, quello rosso no. Esempio: un tavolo non può stare a cavallo di un muro.' },
    new: { title: 'Nuova', text: 'Svuota la plancia e apre Info. Se c\'è già qualcosa chiede conferma. Annulla riporta la missione precedente.' },
    open: { title: 'Apri', text: 'Carica una missione ufficiale, una delle tue o un file .json. Esempio: apri una ufficiale, modificala e salvala con un altro nome.' },
    save: { title: 'Salva', text: 'Mette la missione fra le tue, in questo browser: la trovi nella schermata principale. Serve il nome; lo stesso nome sostituisce la vecchia.' },
    export: { title: 'Esporta', text: 'Scarica il file .json, per conservarlo o passarlo ad altri. Si ricarica con Apri.' },
    play: { title: 'Prova', text: 'Avvia la partita con gli eroi scelti nella schermata principale. È spento finché ci sono errori. Se c\'è una partita salvata chiede conferma prima di sostituirla.' },
    help: { title: 'Aiuto', text: 'Questa finestra.' },
    select: { title: 'Seleziona e sposta', text: 'Clicca un pezzo, una casella o il lato con una porta per vederne le proprietà a destra. Trascina per spostare.' },
    erase: { title: 'Gomma', text: 'Clicca per togliere il pezzo; se non c\'è, la porta vicina; se non c\'è, il segno del tesoro.' },
    startSquare: { title: 'Partenza', text: 'Clicca una casella per far partire lì gli eroi, senza scala. Vince sulla scala. Cliccala di nuovo per toglierla. Senza scala né uscita, la missione si completa tornando alla partenza.' },
    treasure: { title: 'Tesoro', text: 'Clicca una casella per segnarla: lì c\'è un tesoro da cercare. Il testo che si legge si scrive nelle proprietà della casella.' },
    creature: { title: 'Nuova creatura', text: 'Crea un nemico o un alleato con nome, immagine e valori. Esempio: un boss Orco chiamato Ulag con 3 Punti Corpo. Compare fra i pezzi.' },
    rotate: { title: 'Ruota', text: 'Gira di 90 gradi il pezzo selezionato, o il prossimo da posare. I pezzi grandi cambiano fra orizzontale e verticale. Tasto R.' },
    undo: { title: 'Annulla', text: 'Torna indietro di un passo. Ctrl+Z.' },
    redo: { title: 'Ripeti', text: 'Rifà il passo annullato. Ctrl+Y.' },
    info: { title: 'Info missione', text: 'Nome, descrizione (si legge all\'inizio) e mostro errante. Si apre da sola con una missione nuova.' },
    doors: { title: 'Porte', text: 'Scegli il tipo (legno, pietra, bloccata, nascosta, saracinesca) e clicca sul muro fra due caselle. Pietra e saracinesca si mettono anche in mezzo a un corridoio. Cliccando su una porta la togli.' },
    furniture: { title: 'Mobili', text: 'Tavoli, armadi, forzieri e la scala. Occupano una o più caselle e non si passa sopra, tranne la scala.' },
    tile: { title: 'Stanze e passaggi', text: 'Pavimenti speciali, sabbie mobili, ghiaccio scivoloso, botole collegate, tunnel di ghiaccio, scale a chiocciola e specchio. Ci si cammina sopra.' },
    block: { title: 'Blocchi', text: 'Chiudono caselle e passaggi.' },
    trap: { title: 'Trappole', text: 'Restano nascoste in partita finché non si cercano. Fanno eccezione quelle disegnate sul pavimento (magiche, mostro errante), visibili con la stanza.' },
    monster: { title: 'Mostri e personaggi', text: 'Compaiono quando gli eroi scoprono la loro stanza. La scheda dei personaggi (alleati) appare solo se ne esistono.' },
    properties: { title: 'Proprietà', text: 'Selezionando qualcosa compaiono i suoi campi: testo quando si scopre la stanza o la casella, testo quando si cerca, frase di un boss sconfitto, testo di fine missione sulla scala, porta chiusa a chiave. Esempio: seleziona il forziere e scrivi "Trovate 100 monete d\'oro" nel testo di ricerca.' },
    remove: { title: 'Eliminare', text: 'Il cestino nelle proprietà, oppure il tasto Canc, toglie il pezzo o la porta selezionati.' },
    checks: { title: 'Controlli', text: 'In alto a destra compare il primo errore, o una spunta verde. Servono il nome e una sola scala; pezzi e porte devono stare in posizioni valide.' },
    keys: { title: 'Tastiera', text: 'R ruota, Canc elimina, Esc torna alla selezione, Ctrl+Z annulla, Ctrl+Y ripete.' }
  },
  problems: { noName: 'Manca il nome', noStairs: 'Manca la scala o la partenza', manyStairs: 'C\'è più di una scala', badPiece: 'Un pezzo è fuori posto', badDoor: 'Una porta non è su un muro', noWandering: 'Manca il mostro errante' }
}

const en: typeof it = {
  close: 'Close', fullscreen: 'Full screen', dead: 'Mark as dead', revive: 'Revive', players: 'Number of heroes', quests: 'Quests', skull: 'Skull', whiteShield: 'White shield', blackShield: 'Black shield', home: 'Home', editor: 'Editor', settings: 'Settings', bgm: 'Background music', se: 'Sound effects', tts: 'Text to speech', language: 'Language', about: 'About',
  aboutText: 'A companion to play HeroQuest without a Game Master: it keeps the board, reveals rooms, monsters and traps, reads the quest texts and rolls the dice. It includes an editor to create your own quests.',
  licenses: 'Licences', legal: {
    title: 'Disclaimer', software: 'Third-party software',
    project: 'MorcarQuest is a free, unofficial fan project, not affiliated with or endorsed by Hasbro, Avalon Hill, Milton Bradley, Games Workshop or Wizards of the Coast.',
    marks: 'HeroQuest is a trademark of Hasbro. All trademarks mentioned belong to their respective owners.',
    assets: 'The pictures, sounds, fonts (HeroQuest and Caslon Antique) and quests of the HeroQuest set and of the original game belong to their respective authors and owners, and are not covered by the licences below. The quest texts are rewritten, not copied.',
    heroscribe: 'Some classic pieces come from the HeroScribe icon pack: the HeroQuest icons are © Milton Bradley Co. and the other rights holders.',
    own: 'The MorcarQuest and PixelatedQuest drawings and their sounds were made for this project.',
    warranty: 'The app is provided as is, without any warranty.'
  },
  createdWith: 'Created with', createdBy: 'by',
  mission: 'Quest', mine: 'mine', start: 'Start', resume: 'Resume game', import: 'Import file', delete: 'Delete', heroes: 'Heroes', name: 'Name', class: 'Class', avatar: 'Portrait',
  overwrite: 'The saved game will be replaced. Continue?', confirmDelete: 'Delete "{name}"?', badFile: 'Invalid file', subtitle: 'A helper to play HeroQuest without a Game Master', books: { base: 'The Gathering Storm (base)', kellar: 'Kellar\'s Keep', witchlord: 'Return of the Witch Lord', ogre: 'Against the Ogre Horde', wizards: 'Wizards of Morcar', frozen: 'The Frozen Horror', mirror: 'The Mage of the Mirror', company: 'The Company of Death', chaos: 'The Rise of the Chaos God', solo: 'Standalone quests', mine: 'My quests', saved: 'Saved game' }, searchQuest: 'Search by title', noQuestFound: 'No quest found', clearSave: 'Delete saved game', back: 'Back', startMission: 'Start the quest', noTreasure: 'No special treasure: draw a treasure card.', nothingHere: 'There is nothing to find.', logged: { move: '{name}: {from} to {to}', door: '{name} opens door {at}', reveal: '{name} looks down the corridor from {at}', search: '{name}: {action}', add: '{name} placed on {at}', remove: '{name} removed', points: '{name}: {stat} {value}', dead: '{name} died', revive: '{name} is back to life' }, replaceQuest: 'You already have a quest "{name}". Replace it?', storageFull: 'Storage full: saving failed',
  classes: { barbarian: 'Barbarian', dwarf: 'Dwarf', elf: 'Elf', wizard: 'Wizard', thief: 'Thief' },
  abilities: { 'defuse-traps': 'Disarms traps', 'use-spells': 'Casts spells', 'break-locks': 'Picks locks', 'long-range': 'Ranged attack' },
  atk: 'atk', def: 'def', hp: 'hp', mp: 'mp', move: 'move',
  notice: { start: 'Quest', room: 'Room revealed', reveal: 'Discovery', find: 'Search', defeated: 'Defeated', end: 'End of quest', attack: 'Attack', turn: 'Turn', move: 'Move', dice: 'Dice', message: 'Message' },
  nextTurn: 'End turn', searchTreasure: 'Search for treasure', roll: 'Roll', clearDice: 'Clear the dice', rollMorcar: 'Roll for the monsters', morcar: 'Morcar', turnOf: '{name}\'s turn', wandering: 'Wandering monster', monsters: 'Monsters', attacks: '{name} attacks a random hero in sight',
  dice: 'Dice', moveDice: 'Movement', combatDice: 'Combat', log: 'Log', fullLog: 'Full log', monsterStats: 'Monster statistics', notes: 'Notepad', confirmTitle: 'Confirm', fallen: 'Dead', difficulty: 'Difficulty', level: { easy: 'Easy', classic: 'Classic', hard: 'Hard' }, levelHint: { easy: 'Every enemy has 1 Body Point.', classic: 'Enemies have the Body Points of their statistics.', hard: 'Every enemy has 1 more Body Point.' }, anyMonster: 'Are there monsters in sight?', cannotSearch: 'You cannot search while monsters are in sight.',
  search: 'Search', searchTraps: 'Search for traps', noTraps: 'There are no traps.', trapsFound: 'Traps found: {n}', trapsTitle: 'Traps', finishQuest: 'Complete quest', kill: 'Remove {name}', searchDoors: 'Search for secret passages', doorsTitle: 'Secret doors', noDoors: 'There are no secret doors.', doorsFound: 'Secret doors found: {n}. They stay closed until a hero next to them opens them.', doorTitle: 'Door', fakeDoor: 'A false door: it cannot be opened.', teleported: '{hero} goes through the door, rolls {roll} and is sent to square {roll}.', teleportedOnto: '{hero} rolls {roll} and lands on an occupied square: whoever was there loses 1 Body Point, rolls 2 red dice and moves.', noWanderingHere: 'This quest has no wandering monster.', moveNext: 'Move the active hero next to the door to open it.', wanderingCall: 'Wandering monster', addMonster: 'Add monster', tapSquare: 'Tap a free square: {name}', appears: '{monster} appears next to {hero} and attacks at once.', appearsNear: '{monster} appears as close as possible to {hero}.', attackRoll: 'Skulls: {skulls} on {dice} attack dice. {hero} defends.', noRoom: 'No free square for the monster.', lockedDoor: 'The door is locked. Can you open it?', stoneDoor: 'A stone door: it takes at least 2 skulls to open. Did you make it?', art: 'Graphics', color: 'Colour the icons', completed: 'Completed', travel: 'Go to the next map', travelAsk: 'All the heroes go to “{name}”?', finishAsk: 'Complete the quest?', yes: 'Yes', no: 'No', cancel: 'Cancel',
  ed: {
    info: 'Quest info', help: 'Help', select: 'Select and move', erase: 'Eraser', doors: 'Doors', doorKind: { wood: 'Wooden door', stone: 'Stone door', locked: 'Locked door', secret: 'Hidden door', portcullis: 'Portcullis' }, start: 'Start', searchTool: 'Treasure', rotate: 'Rotate (R)', undo: 'Undo', redo: 'Redo',
    new: 'New', load: 'Open', save: 'Save to my quests', export: 'Export', test: 'Play test', saved: 'Quest saved', replace: 'The current draft will be replaced. Continue?',
    furniture: 'Furniture', tile: 'Rooms and passages', block: 'Blocks', trap: 'Traps', monster: 'Monsters', npc: 'Characters', description: 'Description', creature: 'New creature', isNpc: 'Character (not an enemy)', isBoss: 'Boss', portrait: 'Image',
    cell: 'Square', room: 'Room', corridor: 'Corridor', roomText: 'Text when the room is revealed', revealText: 'Text when the square is revealed', findText: 'Text when searched', hasSearch: 'Treasure to find', translating: 'You are writing the English translation', defeatedText: 'Text when defeated', endText: 'Text at the end of the quest', locked: 'Locked'
  },
  help: {
    title: 'How the editor works', start: 'Getting started', files: 'Files and test', tools: 'Tools', pieces: 'Pieces', more: 'More',
    example: { title: 'Example: your first quest', text: '1) In Info write name and description. 2) Pick the furniture and place the stairway: the heroes start there. 3) In the Doors tab pick a kind and click the wall between two rooms. 4) Pick an Orc among the monsters and click inside a room. 5) When the tick is green press Play test.' },
    drag: { title: 'Dragging', text: 'Drag a piece from the list to the board, or move pieces and doors already placed. A green box means you can drop it there, a red one means you cannot. Example: a table cannot sit across a wall.' },
    new: { title: 'New', text: 'Clears the board and opens Info. It asks first if there is something on it. Undo brings the previous quest back.' },
    open: { title: 'Open', text: 'Loads an official quest, one of yours or a .json file. Example: open an official one, change it and save it under another name.' },
    save: { title: 'Save', text: 'Adds the quest to yours, in this browser: you find it on the main screen. It needs a name; the same name replaces the old one.' },
    export: { title: 'Export', text: 'Downloads the .json file, to keep it or share it. Load it again with Open.' },
    play: { title: 'Play test', text: 'Starts a game with the heroes chosen on the main screen. It is off while there are errors. It asks before replacing a saved game.' },
    help: { title: 'Help', text: 'This window.' },
    select: { title: 'Select and move', text: 'Click a piece, a square or the side with a door to see its properties on the right. Drag to move.' },
    erase: { title: 'Eraser', text: 'Click to remove the piece; if there is none, the nearby door; if there is none, the treasure mark.' },
    startSquare: { title: 'Start', text: 'Click a square to make the heroes begin there, with no stairway. It wins over the stairway. Click it again to remove it. With no stairway or exit, the quest is completed back at the start.' },
    treasure: { title: 'Treasure', text: 'Click a square to mark it: there is a treasure to search for. Write the text to be read in the square properties.' },
    creature: { title: 'New creature', text: 'Creates an enemy or an ally with name, image and values. Example: an Orc boss called Ulag with 3 Body Points. It appears among the pieces.' },
    rotate: { title: 'Rotate', text: 'Turns the selected piece, or the next one to place, by 90 degrees. Large pieces switch between horizontal and vertical. R key.' },
    undo: { title: 'Undo', text: 'One step back. Ctrl+Z.' },
    redo: { title: 'Redo', text: 'Does the undone step again. Ctrl+Y.' },
    info: { title: 'Quest info', text: 'Name, description (read at the start) and wandering monster. It opens by itself on a new quest.' },
    doors: { title: 'Doors', text: 'Pick a kind (wood, stone, locked, hidden, portcullis) and click the wall between two squares. Stone and portcullis can also go across a corridor. Click a door to remove it.' },
    furniture: { title: 'Furniture', text: 'Tables, cupboards, chests and the stairway. They take one or more squares and cannot be walked over, except the stairway.' },
    tile: { title: 'Rooms and passages', text: 'Special floors, quicksand, slippery ice, linked trap doors, ice tunnels, spiral stairs and the mirror. Figures can stand on them.' },
    block: { title: 'Blocks', text: 'They close squares and passages.' },
    trap: { title: 'Traps', text: 'Hidden in the game until someone searches for them. The ones drawn on the floor (magic, wandering monster) are seen with their room.' },
    monster: { title: 'Monsters and characters', text: 'They appear when the heroes reveal their room. The characters (allies) tab shows only when there are some.' },
    properties: { title: 'Properties', text: 'Select something to see its fields: text when the room or square is revealed, text when searched, words of a defeated boss, end of quest text on the stairway, locked door. Example: select the chest square and write "You find 100 gold coins" in the search text.' },
    remove: { title: 'Removing', text: 'The bin in the properties, or the Del key, removes the selected piece or door.' },
    checks: { title: 'Checks', text: 'The top right corner shows the first error, or a green tick. A name and exactly one stairway are needed; pieces and doors must be in valid places.' },
    keys: { title: 'Keyboard', text: 'R rotates, Del removes, Esc goes back to selection, Ctrl+Z undoes, Ctrl+Y redoes.' }
  },
  problems: { noName: 'Name missing', noStairs: 'Missing stairs or starting square', manyStairs: 'More than one stairway', badPiece: 'A piece is misplaced', badDoor: 'A door is not on a wall', noWandering: 'Wandering monster missing' }
}

export const i18n = createI18n({
  legacy: false,
  // the system language; English when it is missing or not translated
  locale: navigator.language?.toLowerCase().startsWith('it') ? 'it' : 'en',
  fallbackLocale: 'en',
  messages: { it, en }
})
