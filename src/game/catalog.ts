export type Kind = 'furniture' | 'block' | 'trap' | 'monster' | 'npc'

export interface Stats { move: number, atk: number, def: number, hp: number, mp: number }

export interface Creature extends Stats {
  name: string
  img: string
  kind: 'monster' | 'npc'
  boss?: boolean
}

export interface Def {
  kind: Kind
  it: string
  en: string
  /** width and height in cells at rotation 0 */
  size: [number, number]
  /** one image, or [horizontal, vertical] */
  img: string | [string, string]
  stats?: Stats
  boss?: boolean
  /** a floor tile: drawn under the others, may cross walls and be stood on */
  floor?: boolean
  /** a floor tile that is a danger: listed and coloured with the traps, but always in sight */
  hazard?: boolean
  /** kept so that older quests still open: the editor no longer offers it */
  retired?: boolean
}

/** where the editor lists a piece */
export type Section = Kind | 'tile'
export const sectionOf = (d: Pick<Def, 'kind' | 'floor' | 'hazard'>): Section =>
  d.kind === 'trap' || d.hazard ? 'trap' : d.floor ? 'tile' : d.kind

const piece = (kind: Kind, it: string, en: string, w: number, h: number, img: Def['img']): Def =>
  ({ kind, it, en, size: [w, h], img })
const tile = (it: string, en: string, w: number, h: number, img: string): Def => ({ ...piece('furniture', it, en, w, h, img), floor: true })
const hazard = (...args: Parameters<typeof tile>): Def => ({ ...tile(...args), hazard: true })
const pair = (name: string): [string, string] => [`${name}_horizontal.png`, `${name}_vertical.png`]
const monster = (it: string, en: string, img: string, move: number, atk: number, def: number, hp: number, mp: number): Def =>
  ({ kind: 'monster', it, en, size: [1, 1], img, stats: { move, atk, def, hp, mp } })

export const CATALOG: Record<string, Def> = {
  goblin: monster('Goblin', 'Goblin', 'Goblin.png', 10, 2, 1, 1, 1),
  orc: monster('Orco', 'Orc', 'Orc.png', 8, 3, 2, 1, 2),
  fimir: monster('Fimir', 'Fimir', 'Fimir.png', 6, 3, 3, 2, 3),
  skeleton: monster('Scheletro', 'Skeleton', 'Skeleton.png', 6, 2, 2, 1, 0),
  zombie: monster('Zombi', 'Zombie', 'Zombie.png', 5, 2, 3, 1, 0),
  mummy: monster('Mummia', 'Mummy', 'Mummy.png', 4, 3, 4, 3, 3),
  chaoswarrior: monster('Guerriero del Caos', 'Chaos Warrior', 'ChaosWarrior.png', 7, 4, 4, 3, 3),
  chaoswarlock: monster('Stregone del Caos', 'Chaos Warlock', 'ChaosWarlock.png', 7, 4, 4, 3, 3),
  gargoyle: monster('Gargoyle', 'Gargoyle', 'Gargoyle.png', 6, 4, 5, 3, 4),
  // Ogre Horde: body points are a shared track on the mission sheet, not per figure (only the Lord has his own)
  ogrewarrior: monster('Guerriero Ogre', 'Ogre Warrior', 'OgreWarrior.png', 6, 5, 5, 1, 1),
  ogrechampion: monster('Ogre Campione', 'Ogre Champion', 'OgreChampion.png', 6, 5, 5, 1, 1),
  ogrechieftain: monster('Ogre Comandante', 'Ogre Chieftain', 'OgreChieftain.png', 4, 6, 6, 1, 2),
  ogrelord: { ...monster('Signore degli Ogre', 'Ogre Lord', 'OgreLord.png', 4, 6, 6, 5, 5), boss: true },
  highmage: { ...monster('Alto Mago', 'High Mage', 'HighMage.png', 5, 5, 5, 5, 8), boss: true },
  necromancer: { ...monster('Negromante', 'Necromancer', 'Necromancer.png', 6, 4, 6, 7, 7), boss: true },
  stormmaster: { ...monster('Signore della Tempesta', 'Storm Master', 'StormMaster.png', 7, 6, 5, 5, 6), boss: true },
  orcshaman: { ...monster('Orco Sciamano', 'Orc Shaman', 'OrcShaman.png', 7, 5, 5, 5, 7), boss: true },
  // Frozen Horror
  skaven: monster('Skaven', 'Skaven', 'Skaven.png', 12, 2, 2, 1, 1),
ratogre: monster('Ratto Orco', 'Rat Ogre', 'RatOgre.png', 8, 3, 3, 2, 1),
whiteseer: { ...monster('Veggente Bianco', 'White Seer', 'WhiteSeer.png', 6, 3, 3, 2, 4), boss: true },
troll: monster('Troll', 'Troll', 'Troll.png', 6, 3, 4, 4, 1),
magicskull: monster('Teschio Magico', 'Magic Skull', 'MagicSkull.png', 6, 2, 2, 1, 0),
reaper: monster('Mietitore di Morte', 'Death Reaper', 'Skeleton.png', 8, 3, 3, 3, 0),
chaoseye: tile('Occhio del Caos', 'Eye of Chaos', 1, 1, 'EyeOfChaos.png'),
magiccircle: tile('Cerchio del Potere', 'Circle of Power', 3, 3, 'MagicCircle.png'),
greatpit: tile('Pozzo senza fondo', 'Great Pit', 6, 5, 'BottomlessChasm.png'),
yeti: monster('Yeti', 'Yeti', 'Yeti.png', 8, 3, 3, 5, 2),
  polarbear: monster('Orso da Guerra Polare', 'Polar Warbear', 'PolarWarbear.png', 6, 3, 3, 4, 2),
  icegremlin: monster('Gremlin del Ghiaccio', 'Ice Gremlin', 'IceGremlin.png', 10, 2, 3, 3, 3),
  frozenhorror: { ...monster('Orrore Ghiacciato', 'Frozen Horror', 'FrozenHorror.png', 8, 5, 4, 7, 4), size: [2, 1], boss: true },
  crossbowman: monster('Balestriere', 'Crossbowman', 'Crossbowman.png', 6, 3, 3, 2, 2),
  halberdier: monster('Alabardiere', 'Halberdier', 'Halberdier.png', 6, 3, 3, 2, 2),
  scout: monster('Esploratore', 'Scout', 'Scout.png', 9, 2, 3, 2, 2),
  swordsman: monster('Spadaccino', 'Swordsman', 'Swordsman.png', 5, 4, 4, 2, 2),
  // Mage of the Mirror
  elvenarcher: monster('Arciere Elfico', 'Elven Archer', 'ElvenArcher.png', 6, 4, 2, 3, 2),
  elvenwarrior: monster('Guerriero Elfico', 'Elven Warrior', 'ElvenWarrior.png', 6, 4, 3, 3, 2),
  giantwolf: { ...monster('Lupo Gigante', 'Giant Wolf', 'GiantWolf.png', 9, 6, 3, 5, 1), size: [2, 1] },
  mirrorogre: monster('Ogre', 'Ogre', 'OgreWarrior.png', 4, 6, 4, 10, 2),
  // Company of Death: they parry everything with a single black shield
  deathcrossbow: monster('Balestriere della Morte', 'Death Company crossbowman', 'Crossbowman.png', 6, 2, 3, 1, 2),
  deathscout: monster('Esploratore della Morte', 'Death Company scout', 'Scout.png', 9, 2, 3, 1, 2),
  deathsword: monster('Spadaccino della Morte', 'Death Company swordsman', 'Swordsman.png', 4, 4, 5, 1, 2),
  deathhalberd: monster('Alabardiere della Morte', 'Death Company halberdier', 'Halberdier.png', 6, 3, 3, 1, 2),
  doomguard: monster('Guardia del Destino', 'Doom Guard', 'ChaosWarrior.png', 6, 4, 5, 1, 3),
  stairs: piece('furniture', 'Scala', 'Stairway', 2, 2, 'Stairway.png'),
  table: piece('furniture', 'Tavolo', 'Table', 3, 2, pair('Table')),
  bookcase: piece('furniture', 'Libreria', 'Bookcase', 3, 1, pair('Bookcase')),
  cupboard: piece('furniture', 'Armadio', 'Cupboard', 3, 1, pair('Cupboard')),
  fireplace: piece('furniture', 'Camino', 'Fireplace', 3, 1, pair('Fireplace')),
  weaponrack: piece('furniture', 'Rastrelliera', 'Weapons rack', 3, 1, pair('WeaponsRack')),
  tomb: piece('furniture', 'Tomba', 'Tomb', 3, 2, pair('Tomb')),
  torturetable: piece('furniture', 'Ruota di tortura', 'Rack', 3, 2, pair('Rack')),
  alchemistsbench: piece('furniture', 'Banco da alchimista', 'Alchemist\'s bench', 3, 2, pair('AlchemistsBench')),
  sorcererstable: piece('furniture', 'Tavolo dello stregone', 'Sorcerer\'s table', 3, 2, pair('SorcerersTable')),
  gravestone: piece('furniture', 'Lapide', 'Gravestone', 2, 1, pair('Gravestone')),
  chest: piece('furniture', 'Forziere', 'Treasure chest', 1, 1, 'TreasureChest.png'),
  throne: piece('furniture', 'Trono', 'Throne', 1, 1, 'Throne.png'),
  ogrethrone: piece('furniture', 'Trono degli Ogre', 'Ogre throne', 1, 1, 'OgreThrone.png'),
  // floor tiles: put them first in a mission so the figures are drawn on top
  battleroom: tile('Sala della battaglia', 'Battle room', 4, 5, 'BattleRoom.png'),
  carpetroom: tile('Sala del tappeto', 'Carpet room', 4, 4, 'CarpetRoom.png'),
  chaosroom: tile('Fossa del Caos', 'Chaos room', 8, 7, 'ChaosRoom.png'),
  pitroom: tile('Ponte sul pozzo', 'Pit room', 4, 5, 'PitRoom.png'),
  suneyeroom: tile('Sala dell\'occhio solare', 'Sun eye room', 4, 4, 'SunEyeRoom.png'),
  surface: tile('Superficie', 'Surface', 8, 5, 'Surface.png'),
  icecave: tile('Entrata della cava di ghiaccio', 'Ice cave entrance', 6, 5, 'IceCaveEntrance.png'),
  gremlinroom: tile('Tesoro dei Gremlin', 'Gremlin treasure room', 3, 4, 'IceGremlinTreasureRoom.png'),
  icevault2x3: tile('Stanza ghiacciata piccola', 'Small ice vault', 2, 3, 'IceVault2x3.png'),
  icevault3x4: tile('Stanza ghiacciata grande', 'Large ice vault', 3, 4, 'IceVault3x4.png'),
  iceledge: tile('Crepaccio ghiacciato', 'Ice ledge', 3, 5, 'IceLedge.png'),
  cageroom: tile('Stanza della gabbia', 'Cage room', 4, 4, 'CageRoom.png'),
  chasm: tile('Abisso senza fondo', 'Bottomless chasm', 4, 4, 'BottomlessChasm.png'),
  fogroom: tile('Stanza della nebbia vivente', 'Living fog room', 4, 4, 'LivingFogRoom.png'),
  scepterroom: tile('Stanza dello scettro', 'Sceptre room', 4, 4, 'ScepterRoom.png'),
  frozencrypt: tile('Cripta ghiacciata', 'Frozen crypt', 3, 5, 'FrozenCryptRoom.png'),
  seatofpower: tile('Trono del potere', 'Seat of power', 5, 6, 'SeatOfPower.png'),
  icyriver3: tile('Fiume ghiacciato corto', 'Short icy river', 1, 3, 'IcyRiver1x3.png'),
  icyriver8: tile('Fiume ghiacciato lungo', 'Long icy river', 1, 8, 'IcyRiver1x8.png'),
  iceslide: tile('Scivolo di ghiaccio', 'Ice slide', 1, 8, 'IceSlide.png'),
  slipperyice: tile('Lastra di ghiaccio', 'Slippery ice', 1, 1, 'SlipperyIce1x1.png'),
  slipperyice2: tile('Lastra di ghiaccio 2x1', 'Slippery ice 2x1', 2, 1, 'SlipperyIce2x1.png'),
  slipperyice3: tile('Lastra di ghiaccio 3x1', 'Slippery ice 3x1', 3, 1, 'SlipperyIce3x1.png'),
  slipperyice6: tile('Lastra di ghiaccio 2x3', 'Slippery ice 2x3', 2, 3, 'SlipperyIce2x3.png'),
  icetunnela: tile('Tunnel di ghiaccio A', 'Ice tunnel A', 1, 1, 'IceTunnelA.png'),
  icetunnelb: tile('Tunnel di ghiaccio B', 'Ice tunnel B', 1, 1, 'IceTunnelB.png'),
  icetunnelc: tile('Tunnel di ghiaccio C', 'Ice tunnel C', 1, 1, 'IceTunnelC.png'),
  wmtrap: hazard('Trappola mostro errante', 'Wandering monster trap', 1, 1, 'WanderingMonsterTrap.png'),
  // magic traps cannot be found by searching: they are floor marks, seen with their room, and applied by hand
  fireburst: hazard('Trappola esplosiva di fuoco', 'Fireburst trap', 1, 1, 'FireburstTrap.png'),
  hurricane: hazard('Trappola dell\'uragano', 'Hurricane trap', 1, 1, 'HurricaneTrap.png'),
  teleporta: hazard('Teletrasporto A', 'Teleport trap A', 1, 1, 'TeleportTrapA.png'),
  teleportb: hazard('Teletrasporto B', 'Teleport trap B', 1, 1, 'TeleportTrapB.png'),
  spiralstairs: tile('Scala a chiocciola', 'Spiral stairs', 2, 2, 'SpiralStairs.png'),
  portcullis: { ...hazard('Saracinesca', 'Portcullis', 1, 1, 'Portcullis.png'), retired: true },
  trapdoor: tile('Botola collegata', 'Linked trap door', 1, 1, 'TrapDoor.png'),
  mirror: tile('Specchio', 'Mirror', 1, 1, 'Mirror.png'),
  quicksand: tile('Sabbie mobili', 'Quicksand', 5, 6, 'Quicksand.png'),
  innersanctum: tile('Santuario di Sinestra', 'Inner sanctum', 5, 6, 'InnerSanctum.png'),
  block: piece('block', 'Blocco singolo', 'Single block', 1, 1, 'SingleBlockedSquare.png'),
  block2: piece('block', 'Blocco doppio', 'Double block', 2, 1, pair('DoubleBlockedSquare')),
  pit: piece('trap', 'Botola', 'Pit trap', 1, 1, 'PitTrap.png'),
  spear: piece('trap', 'Lancia', 'Spear trap', 1, 1, 'SpearTrap.png'),
  rock: piece('trap', 'Masso', 'Falling rock', 1, 1, 'FallingRock.png'),
  arrow: piece('trap', 'Freccia', 'Arrow trap', 1, 1, 'Arrow.png'),
  deeppit: piece('trap', 'Pozzo dell\'oscurità', 'Deep pit', 1, 1, 'DeepPitTrap.png'),
  stalactite: piece('trap', 'Stalattite', 'Stalactite', 1, 1, 'Stalactite.png'),
  iceaxe: piece('trap', 'Ascia oscillante', 'Swinging axe', 1, 1, 'SwingingAxe.png'),
  swingingaxe: piece('trap', 'Lama oscillante (scatta)', 'Swinging blade (trigger)', 1, 1, 'SwingingAxe.png'),
  swingingblade: piece('trap', 'Lama oscillante (raggio)', 'Swinging blade (reach)', 1, 1, 'SwingingBladeTrap.png')
}

/** images offered for custom creatures */
export const PORTRAITS = [...new Set(Object.values(CATALOG).filter(d => d.kind === 'monster').map(d => d.img as string)),
  'DragonStrike.Wizard_EU.png', 'TheMageOfTheMirror.Prospector_EU.png',
  ...['Knight', 'Noble', 'Mage', 'Princess', 'Woman', 'Child', 'Citizen', 'DwarfPriest', 'Hun', 'ElfScout'].map(n => `Npc${n}.png`)]

export interface HeroClass extends Stats { img: string, ability: string[] }

export const CLASSES: Record<string, HeroClass> = {
  barbarian: { img: 'Barbarian_EU.png', move: 2, atk: 3, def: 2, hp: 8, mp: 2, ability: [] },
  dwarf: { img: 'Dwarf_EU.png', move: 2, atk: 2, def: 2, hp: 7, mp: 3, ability: ['defuse-traps'] },
  elf: { img: 'Elf_EU.png', move: 2, atk: 2, def: 2, hp: 6, mp: 4, ability: ['use-spells'] },
  wizard: { img: 'Wizard_EU.png', move: 2, atk: 1, def: 2, hp: 4, mp: 6, ability: ['use-spells'] },
  thief: { img: 'DragonStrike.Thief_EU.png', move: 2, atk: 2, def: 2, hp: 4, mp: 6, ability: ['break-locks', 'long-range'] }
}
