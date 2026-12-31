<p align="center">
  <img src="public/theme/morcarquest/ui/logo.svg" alt="MorcarQuest logo" width="200">
</p>

# MorcarQuest

[Italiano](README_IT.md)

An app to play **HeroQuest without a Game Master**: it keeps the board, reveals rooms, monsters, doors and traps as the heroes explore, reads the quest texts and rolls the dice. It includes the quests of the base game, Kellar's Keep, Return of the Witch Lord, Against the Ogre Horde and other expansions, plus an editor to create your own.

It is an aid for the board game, not a video game: miniatures, cards, hero points, combat and movement stay on the table.

Unofficial fan project. HeroQuest is a trademark of Hasbro.

## Contents

- [Getting started](#getting-started)
- [Start screen](#start-screen)
- [During the game](#during-the-game)
- [Settings](#settings)
- [The quests](#the-quests)
- [Editor](#editor)
- [Heroes and monsters](#heroes-and-monsters)
- [Saves](#saves)
- [Quest format](#quest-format)
- [Development](#development)
- [Known limitations](#known-limitations)

## Getting started

You need a recent Node.js (developed with Node 26).

    npm install
    npm run dev       # development server
    npm run build     # type check and build into dist/

`dist/` is a static site, with no server or database: you can also publish it in a subfolder. Opening `index.html` straight from disk does not work.

## Start screen

1. **Quest**: logo and quest button, which opens the list with search by title and filters by book (saved game, base, Kellar's Keep, Return of the Witch Lord, Against the Ogre Horde, your own). The description is shown below. From here you can import a `.json` quest (also in the format of the old app), delete one of yours or delete the saved game.
2. **Heroes**: **Start** leads to the choice of 1–5 heroes (name, class, portrait, also from a photo). **Start the quest** begins the game; if there is already a saved one, it asks for confirmation.

On the heroes screen you also choose the difficulty. It is remembered per quest and saved with the game. On the main screen it is shown only for the saved game.

| Difficulty | Body Points of enemies (bosses included) |
|---|---|
| Easy | 1 |
| Classic | As in the statistics |
| Hard | As in the statistics + 1 |

With the saved game selected, **Start** resumes it.

The top bar leads to home, current game and editor, turns the music on or off and opens the settings, where you also find full screen.

## During the game

### Turns

The heroes play in order, then Morcar (the Game Master). **End turn** moves to the next one and skips the dead. The skull next to a hero marks them as dead, the heart revives them.

### Movement

Drag a hero or a monster, or tap it and then tap the destination. The square must be revealed and free (no furniture, blocks, monsters or other heroes; stairways are fine). The app does **not** check distance or path: count the squares on the table.

### Exploration

- **Doors**: tap them to open, only when the active hero is on one of the two adjacent squares. A locked door asks whether you can open it.
- **Corridors**: the green arrows extend the view in a straight line; a block stops it. In the wide corridor both rows are revealed.
- **Linked trap doors, ice tunnels, spiral stairs**: a hero who reaches one moves to its twin, which is revealed. Apply damage and end of turn by hand; move monsters by dragging them.
- **Entrances**: in quests with linked maps, the green door icons on the edge reveal the spot where the heroes come back in.
- **Texts**: rooms, squares, searches and defeats show their text in a window.
- **Log**: shows the last 5 entries; the expand button opens the full list with date, time and, under the icons, the full text of windows and actions. Actions are drawn with icons and portraits (the words appear on hover). It records every move (movement, doors, searches, points, dice) and every message, with the answers given.

### Search actions

Each hero has **one** search per turn among these three. The app first asks whether there are monsters in sight: if so, you cannot search.

| Action | Effect |
|---|---|
| Search for treasure | Finds the quest treasure in the hero's room or in the corridor in sight; in an empty room it invites you to draw a card |
| Search for traps | Shows the traps in the room or corridor stretch of the hero and points out trapped chests and furniture |
| Search for secret passages | Shows the secret doors in the area. They stay closed until a hero next to them opens them |

In a corridor, before any search the hero looks in every direction and the squares in sight are revealed.

### Monsters

- The **?** button opens the statistics of all base monsters, at the quest difficulty; you can change the filter.
- The **notepad** (between the searches and **Complete quest**) is free-form: it is kept even from one quest to another.
- The monsters panel lists the types in sight, plus the wandering monster (paw icon), with a button next to it to make it appear.
- In Morcar's turn, tapping a monster in the list announces its attack on a hero.
- **+** adds a monster on a free square.
- Selecting a monster shows its card with Body and Mind Points; the bin on the card removes it. At 0 Body Points it leaves the board.
- Bosses and characters always have their card visible. With a boss in sight the music changes.
- **Wandering monster** (when the card is drawn): it appears next to the active hero and rolls its attack. If there is no free square next to them, it goes as close as possible in the room and does not attack.

### Dice

From 1 to 10, chosen with **−** and **+**, then the button with the portrait of the active hero and the die, or the one with Morcar (for monsters: the log shows Morcar). The broom clears the result. Movement: also shows the total. Combat: 3 skull faces, 2 white shield, 1 black shield.

### End of quest

Tap the stairway (or the exit, marked on the board) or the **Complete quest** button: it shows the final text and ends the game.

## Settings

| Option | Default |
|---|---|
| Background music | on |
| Sound effects | on |
| Text to speech (uses the browser voice) | off |
| Graphics: **MorcarQuest** (redrawn board, pieces, furniture, logo, tab icon and header), **PixelatedQuest** (the same in 8-bit pixel art, already coloured) or **HeroQuest** (classic). Each set has its own sounds and music | MorcarQuest |
| Colour the icons: heroes red, furniture brown, enemies green, doors grey, traps purple, NPCs blue, blocks slate, tiles teal; stairways stay black (player photos stay as they were) | off |
| Language (Italian and English flags) | system language; English if it is not Italian |

The **About** button shows logo, version, description and author; **Licences** collects the notices on trademarks and materials and the licences of the software used. The language changes the interface and the quest texts. The texts of the official quests are rewritten in both languages, with the original titles.

To translate a quest of yours, open the editor and switch language: the text fields write the translation and show the original below.

## The quests

Maps and rules come from the quest book of the base game; the Italian and English texts are rewritten, not copied.

| No. | Title | Wandering monster | Special rules handled by the app |
|---|---|---|---|
| 1 | The Trial | Orc | Boss Verag; guardian mummy |
| 2 | The Rescue of Sir Ragnar | Orc | Sir Ragnar as an ally; the alarm opens the whole map; secret door; trapped chest |
| 3 | Lair of the Orc Warlord | Orc | Boss Ulag |
| 4 | Prince Magnus' Gold | Fimir | Boss Gulthor |
| 5 | Melar's Maze | Zombie | Door behind the throne revealed only by searching for treasure; stone gargoyle |
| 6 | Legacy of the Orc Warlord | Fimir | Start from the cell; boss Grak |
| 7 | The Lost Wizard | Mummy | Stone warriors; Wardoz |
| 8 | The Fire Mage | Fimir | Boss Balur |
| 9 | Race Against Time | Fimir | Start away from the stairway |
| 10 | Castle of Mystery | none | Doors teleport with 2 dice |
| 11 | Bastion of Dread | Fimir | Stone gargoyle; warrior with a magic sword |
| 12 | Barak Tor - Barrow of the Witch Lord | Skeleton | False doors; Witch Lord |
| 13 | Quest for the Spirit Blade | Chaos Warrior | |
| 14 | Return to Barak Tor | Mummy | Stronger Witch Lord |

To apply by hand (the app shows the text): boss spells, immunity to hits, lost equipment, carried objects, bounties and rewards, falling boulders and ceilings, only one door per turn in quest 10.

The base book also includes quest 0, "The Maze".

### Kellar's Keep

Ten quests. They start from a door on the edge and end at an exit (quest 3 on the stairway). Maps, monsters and NPCs (Ograk, Petrokk, Gragor, Skeleton Kings, Rock guardian) are in the game; the special rules (rolling boulder, reinforcements, shapeshifter, linked trap doors, Cloud of Chaos) appear as messages and are applied by hand. The decorative stairs in the corridors are not drawn.

### Return of the Witch Lord

Ten quests. Maps, monsters, tombstones and NPCs (Spectral Knights, Bellthor, Skulmar, Guardians of Doom, Kessandria, orc statues, Witch Lord) are in the game. The special rules (Revolving Room, Mist of Death, doors that vanish or return, reinforcements on the X squares, immunities) appear as messages and are applied by hand.

### Against the Ogre Horde

Seven quests. Ogres, throne, pits of darkness, swinging blades and floor tiles (surface, Pit of Chaos, bridge over the pit, decorated rooms) use the HeroScribe icons. The Ogres' Body Points are a single row ticked off by hand: the app shows it when it reveals them. Stone Doors have their own drawing and ask whether you rolled the 2 skulls; mind spells appear as messages.

### Wizards of Morcar

Five quests. The four Wizards (Zanwrath, Fanrax, Boroush, Grawshak) with their statistics and the elite guards are in the game, with the magic traps (fire, hurricane, teleport) drawn on the floor. Spells, magic statue, darkness and magic traps are applied by hand following the messages. The final quest has no stairway: it ends when the four Wizards are dead.

### The Frozen Horror

Ten quests: three solo ones for the Barbarian, then six group ones plus a double one. The double one (9 and 10) is split into two quests linked by the stairway: the app does not keep points and killed monsters when moving from one to the other, so note them by hand. Frozen Horror, Yeti, polar bears, Gremlins, mercenaries, NPCs (Krag, Gothar, Vilor, Kelvinos) and the ice tiles are in the game. Slippery ice, slides, tunnels, frozen rooms, crevasses, fog and Wandering Monster traps appear as messages and are applied by hand. Hiring Mercenaries is not handled.

### The Mage of the Mirror

Nine quests: three solo ones for the Elf, then five group ones plus a double one (9 and 10), merged into one: the right half of the board is the fortress, the left half the Realm of Reflection, which is revealed by searching for treasure in the mirror room. Elven archers and warriors, giant wolves, Ogres, Sinestra, Tormuk, the Master Alchemist, the NPCs (the Queen's handmaidens, Scout, Millandriell), mirrors, shrine, quicksand, linked trap doors and portcullises are in the game. Trap doors, portcullises, quicksand, lycanthropy, spells and Wandering Monster traps appear as messages and are applied by hand.

### The Company of Death

Four linked maps, split into four quests to be played in the order 1, 2, 4, 3 (map 3 is Hinsgrim's lair). Company warriors and Doom Guard, Hinsgrim, Delzarron and the spirit of Vadim Gorfell are in the game; the four weapons of the warriors are assigned in rotation. The parry with a single black shield, temples, chest traps and spells appear as messages. Doors on the edge, once revealed, take all the Heroes to the next map. When you return to a map, exploration, doors, traps and treasures already found remain; the monsters are back in place, as the book says. The group always travels together.

In the editor the Start tool (flag) chooses the square the heroes start from, in place of the stairway.

In the quest list (home and editor) a green tick marks those completed with **Complete quest**; this stays in the browser.

### The Rise of the Chaos God

A campaign of fourteen quests, from the isle of Nifon to the battle against Grimdead. NPCs: Princess Miku and Lord Godor. Named opponents: Berag, the Captain, Ginim, Borough (healthy and wounded), Grimdead.

Rules to apply by hand (the quest shows them as messages): chests to carry (1), Ginim's curse (9), magic barrier (8), one-way doors and per-hero transport (7), immunity of Borough and Grimdead, the sequence of artifacts to kill Grimdead (14). In quest 12 the doors teleport: tap the door to roll the dice.

### Standalone quests

24 quests outside the expansions, mostly mini campaigns: Eyes of Chaos (2), The Hunt for the Creatures (3), The Sleep Wizard (3), The City of Slaves (5), Lord Kerg (3), plus the single quests. Two of them are solo (Barbarian and Wizard).

Monsters and NPCs are on the board; the special rules appear as messages and are applied by hand. Keys, objects carried from one quest to another and the outdoor areas of The Inn of Chaos are not handled by the app.

## Editor

- **To the right** of the board: files (new, open, save, export, play test, help) with the first error or the green tick at the bottom, then tools (select, eraser, door, secret door, treasure, new creature, rotate, undo, redo, info), pieces and properties.
- **Quest info** (ⓘ): name, description and wandering monster. It is already open on a new quest.
- **Help** (?): explains every button with examples.
- **Pieces**: furniture, blocks, traps, monsters, characters. Large pieces can be rotated and cannot cross walls or overlap.
- **Dragging**: a piece from the palette to the board, or pieces and doors already placed. The image follows the pointer, the green or red box tells whether you can drop it there.
- **New creature**: name, image, movement, attack, defence, Body, Mind; boss or allied character.
- **Texts**: description, room revealed, square revealed, search, defeat (bosses and characters), end of quest (stairway).
- **Doors**: can be locked.
- **Files**: new, open (official or yours), import, save to my quests, export `.json`, play test.

Checks before testing: name present, exactly one stairway, pieces and doors in valid positions, valid wandering monster.

| Key | Action |
|---|---|
| R | Rotate |
| Del / Backspace | Delete the selection |
| Esc | Back to selection |
| Ctrl+Z | Undo |
| Ctrl+Shift+Z / Ctrl+Y | Redo |

A starting point other than the stairway, teleports, false or hidden doors and special events can only be set in the JSON. The editor keeps them.

## Heroes and monsters

### Heroes

| Class | Movement (dice) | Attack | Defence | Body | Mind |
|---|---|---|---|---|---|
| Barbarian | 2 | 3 | 2 | 8 | 2 |
| Dwarf | 2 | 2 | 2 | 7 | 3 |
| Elf | 2 | 2 | 2 | 6 | 4 |
| Wizard | 2 | 1 | 2 | 4 | 6 |
| Thief | 2 | 2 | 2 | 4 | 6 |

Class abilities are only indicated by an icon.

### Monsters

| Monster | Movement | Attack | Defence | Body | Mind |
|---|---|---|---|---|---|
| Goblin | 10 | 2 | 1 | 1 | 1 |
| Orc | 8 | 3 | 2 | 1 | 2 |
| Fimir | 6 | 3 | 3 | 2 | 3 |
| Skeleton | 6 | 2 | 2 | 1 | 0 |
| Zombie | 5 | 2 | 3 | 1 | 0 |
| Mummy | 4 | 3 | 4 | 3 | 3 |
| Chaos Warrior | 7 | 4 | 4 | 3 | 3 |
| Chaos Warlock | 7 | 4 | 4 | 3 | 3 |
| Gargoyle | 6 | 4 | 5 | 3 | 4 |

## Saves

Everything stays in the browser's `localStorage`: settings, heroes, current game, saved quests and editor draft. Changing browser or clearing the data loses it. To keep a quest use **Export**. The current game cannot be exported.

## Quest format

JSON, version 2. The board has 19 rows and 26 columns; a square is `"row-column"` starting from 1. Rooms are defined in `src/game/board.json`.

```json
{
  "version": 2,
  "name": "Example",
  "description": "Text read at the start.",
  "lang": "en",
  "wandering": "orc",
  "pieces": [
    { "id": "p1", "type": "stairs", "at": "2-2", "rot": 90 },
    { "id": "p2", "type": "orc", "at": "4-4", "rot": 0 }
  ],
  "doors": [{ "a": "3-5", "b": "3-6" }],
  "searches": ["4-5"],
  "events": { "find@4-5": [{ "type": "message", "text": "25 gold coins." }] },
  "roomTexts": { "A": "The room is cold." },
  "custom": {}
}
```

| Field | Content |
|---|---|
| `wandering` | Wandering monster type; `""` if there is none |
| `lang` | Optional: language of the texts, `it` (default) or `en` |
| `translations` | Optional: `{ "en": { "original text": "translation" } }` |
| `start` | Optional: starting square, if different from the stairway |
| `starts` | Optional: one starting square per hero; the first four are dealt at random, the fifth goes to the fifth hero |
| `exit` | Optional: exit square, for quests that do not end on the stairway |
| `teleports` | Optional: from the total of 2 dice (`"2"`…`"12"`) to a square |
| `pieces` | `at` is the top left square; `rot` is 0, 90, 180 or 270 |
| `doors` | Side between two squares. Options: `secret`, `locked`, `fake`, `hidden` (secret door that no search finds) |
| `searches` | Squares with a treasure to search for |
| `events` | Key `event@square`; events `reveal`, `find`, `traps`, `defeated`, `end` |
| `custom` | Quest creatures: `kind` (`monster`/`npc`), `name`, `img`, `boss`, `move`, `atk`, `def`, `hp`, `mp`. They can redefine a standard type |

Event actions: `{ "type": "message", "text": "…" }`, `{ "type": "revealDoor", "door": "8-5|8-6" }` (with `"open": true` the door also opens), `{ "type": "revealAll" }`.

Piece types:

- **Monsters**: `goblin`, `orc`, `fimir`, `skeleton`, `zombie`, `mummy`, `chaoswarrior`, `chaoswarlock`, `gargoyle`
- **Furniture**: `stairs`, `table`, `bookcase`, `cupboard`, `fireplace`, `weaponrack`, `tomb`, `torturetable`, `alchemistsbench`, `sorcererstable`, `gravestone`, `chest`, `throne`, `ogrethrone`
- **Floor tiles**: `surface`, `chaosroom`, `pitroom`, `battleroom`, `carpetroom`, `suneyeroom` (write them first, so the figures are drawn on top)
- **Blocks**: `block`, `block2`
- **Traps**: `pit`, `spear`, `rock`, `arrow`

## Development

Vue 3, Quasar 2, Vite, TypeScript, Pinia, vue-i18n, Vitest. Material Design icons.

    npm test          # rules, quests, converter
    npm run build

| Path | Content |
|---|---|
| `src/game/` | Rules, format, validation and converter, with no interface |
| `src/pages/` | Home, game, editor |
| `src/missions/` | The quests: `base/` and a folder for each expansion |
| `public/theme/<theme>/` | Everything that changes with the graphics (`heroquest`, `morcarquest`, `pixelatedquest`): `img/` pieces, furniture, doors and tiles, `heroes/` portraits, `sounds/` effects and music, `ui/` board, logo, favicon and background. File names are the same in all themes |
| `public/` | Fonts and flags, shared by all themes |
| `tools/pixel-art/` | `node tools/pixel-art/gen.mjs` (needs Playwright) creates the PixelatedQuest graphics in `public/theme/pixelatedquest/` from the Morcar drawings |
| `tools/sounds/` | `node tools/sounds/gen.mjs` (needs ffmpeg) creates the MorcarQuest and PixelatedQuest sounds |
| `tools/morcar-art/` | `node tools/morcar-art/gen.mjs` redraws the MorcarQuest graphics in `public/theme/morcarquest/` |
| `.github/workflows/version.yml` | Versioning |

**Version**: on every push to a branch a GitHub Action bumps the patch in `package.json` with a new commit. After a push run `git pull` before the next commit.

## Known limitations

- No check of distance, path or line of sight for attacks and spells.
- Cards, equipment, gold and hero points are not handled.
- Spells and trap disarming are resolved on the table.
- Monster statistics have not been compared with the official Game Master screen.
