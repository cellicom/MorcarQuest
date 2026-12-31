import boardData from './board.json' with { type: 'json' }
import { CATALOG, type Creature, type Def } from './catalog.ts'

export const ROWS: number = boardData.rows
export const COLS: number = boardData.cols

/** "row-col", 1-based */
export type Cell = string
export type Rot = 0 | 90 | 180 | 270
/** 'traps' answers the search for traps: chest and furniture traps, which are not tiles */
export type Trigger = 'reveal' | 'find' | 'traps' | 'defeated' | 'end'
export type Action =
  | { type: 'message', text: string }
  /** quest specific: this shows a hidden secret door (by key) */
  | { type: 'revealDoor', door: string, open?: boolean }
  /** quest specific: the whole map is shown and every door opens */
  | { type: 'revealAll' }

export interface Piece { id: string, type: string, at: Cell, rot: Rot }
/** a door is the edge between two adjacent cells */
export interface Door {
  a: Cell
  b: Cell
  secret?: boolean
  locked?: boolean
  /** hard to open: it takes a good throw of the dice */
  stone?: boolean
  portcullis?: boolean
  /** a false door: it never opens */
  fake?: boolean
  /** a secret door that no search can find */
  hidden?: boolean
}

export type Lang = 'it' | 'en'
/** Body Points of the enemies: all 1, as printed, or one more */
export const DIFFICULTIES = ['easy', 'classic', 'hard'] as const
export type Difficulty = typeof DIFFICULTIES[number]

export type Dir = 'up' | 'down' | 'left' | 'right'

export interface Mission {
  version: 2
  /** chosen when the quest is started; 'classic' if missing */
  difficulty?: Difficulty
  /** language the texts are written in ('it' if missing) */
  lang?: Lang
  /** texts in other languages, by original text: so they follow a piece or event that moves */
  translations?: Partial<Record<Lang, Record<string, string>>>
  name: string
  description: string
  /** '' when the quest has no wandering monster */
  wandering: string
  /** where heroes begin, if not on the stairs */
  start?: Cell
  /** one square per hero: the first four are dealt at random, a fifth hero takes the fifth */
  starts?: Cell[]
  /** the way out, for quests that do not end on the stairs */
  exit?: Cell
  /** squares with a door on the edge of the board, in quests laid out over linked maps */
  entries?: Cell[]
  /** the quest, by name, lying beyond each side of the board */
  neighbours?: Partial<Record<Dir, string>>
  /** going through any door sends the hero to the square numbered like the 2d6 roll */
  teleports?: Record<string, Cell>
  pieces: Piece[]
  doors: Door[]
  /** cells with a search button */
  searches: Cell[]
  /** key: `${trigger}@${cell}` */
  events: Record<string, Action[]>
  roomTexts: Record<string, string>
  custom: Record<string, Creature>
}

export const emptyMission = (): Mission => ({
  version: 2, name: '', description: '', wandering: 'orc',
  pieces: [], doors: [], searches: [], events: {}, roomTexts: {}, custom: {}
})

/** a text of the quest in the wanted language, or as written */
export function tr (m: Mission, text: string, lang: Lang): string {
  const table = m.translations?.[lang]
  return table && Object.hasOwn(table, text) ? table[text] : text
}

/** write (or, if empty, remove) the translation of a text */
export function setTr (m: Mission, lang: Lang, text: string, value: string) {
  const table = ((m.translations ??= {})[lang] ??= {})
  if (value) table[text] = value
  else delete table[text]
}

/** the original text changed: its translations stay with it */
export function retext (m: Mission, from: string, to: string) {
  if (!from || from === to) return
  for (const table of Object.values(m.translations ?? {})) {
    if (!Object.hasOwn(table, from)) continue
    if (to) table[to] = table[from]
    delete table[from]
  }
}

export const cell = (r: number, c: number): Cell => `${r}-${c}`
export const rc = (id: Cell): [number, number] => id.split('-').map(Number) as [number, number]
export const inBoard = (r: number, c: number) => r >= 1 && r <= ROWS && c >= 1 && c <= COLS

const ROOM_OF = new Map<Cell, string>()
for (const [name, room] of Object.entries(boardData.rooms)) for (const id of room.cells) ROOM_OF.set(id, name)

/** room letter, or '' for the corridor */
export const roomOf = (id: Cell) => ROOM_OF.get(id) ?? ''
export const roomCells = (room: string): Cell[] => (boardData.rooms as Record<string, { cells: Cell[] }>)[room]?.cells ?? []

export function defOf (m: Mission, type: string): Def | undefined {
  const def = printed(m, type)
  if (!def?.stats || def.kind !== 'monster' || (m.difficulty ?? 'classic') === 'classic') return def
  return { ...def, stats: { ...def.stats, hp: m.difficulty === 'easy' ? 1 : def.stats.hp + 1 } }
}

/** the piece as the game or the quest describes it, whatever the difficulty */
function printed (m: Mission, type: string): Def | undefined {
  // a quest can redefine a standard monster, so its own creatures come first
  if (!Object.hasOwn(m.custom, type)) return Object.hasOwn(CATALOG, type) ? CATALOG[type] : undefined
  const c = m.custom[type]
  return { kind: c.kind, it: tr(m, c.name, 'it'), en: tr(m, c.name, 'en'), size: [1, 1], img: c.img, stats: c, boss: c.boss }
}

export function sizeOf (def: Def, rot: Rot): [number, number] {
  const [w, h] = def.size
  return rot % 180 ? [h, w] : [w, h]
}

/** cells covered by a piece; [] if it does not fit on the board */
export function footprint (def: Def, at: Cell, rot: Rot): Cell[] {
  const [r, c] = rc(at)
  const [w, h] = sizeOf(def, rot)
  if (!inBoard(r, c) || !inBoard(r + h - 1, c + w - 1)) return []
  const out: Cell[] = []
  for (let i = 0; i < h; i++) for (let j = 0; j < w; j++) out.push(cell(r + i, c + j))
  return out
}

export const cellsOf = (m: Mission, p: Piece): Cell[] => {
  const def = defOf(m, p.type)
  return def ? footprint(def, p.at, p.rot) : []
}

const floor = (m: Mission, p: Piece) => defOf(m, p.type)?.floor

/** a figure or a piece of furniture wins over the floor tile under it */
export const pieceAt = (m: Mission, id: Cell) => {
  const here = m.pieces.filter(p => cellsOf(m, p).includes(id))
  return here.find(p => !floor(m, p)) ?? here[0]
}

/** inside the board, not across a wall, not over another piece */
export function canPlace (m: Mission, p: Piece): boolean {
  const cells = cellsOf(m, p)
  if (!cells.length) return false
  if (floor(m, p)) return true
  if (cells.some(id => roomOf(id) !== roomOf(cells[0]))) return false
  return !m.pieces.some(o => o.id !== p.id && !floor(m, o) && cellsOf(m, o).some(id => cells.includes(id)))
}

export function makeDoor (x: Cell, y: Cell, extra: Partial<Door> = {}): Door {
  const [a, b] = [x, y].sort((p, q) => rc(p)[0] - rc(q)[0] || rc(p)[1] - rc(q)[1])
  return { ...extra, a, b }
}
export const DOOR_KINDS = ['wood', 'stone', 'locked', 'secret', 'portcullis'] as const
export type DoorKind = typeof DOOR_KINDS[number]
export const DOOR_FLAGS: Record<DoorKind, Partial<Door>> =
  { wood: {}, stone: { stone: true }, locked: { locked: true }, secret: { secret: true }, portcullis: { portcullis: true } }
export const doorKind = (d: Door): DoorKind =>
  d.secret ? 'secret' : d.stone ? 'stone' : d.portcullis ? 'portcullis' : d.locked ? 'locked' : 'wood'
export const DOOR_IMG: Record<DoorKind, string> =
  { wood: 'Door', stone: 'StoneDoor', locked: 'LockedDoor', secret: 'SecretDoor', portcullis: 'PortcullisDoor' }

export const doorKey = (d: Door) => `${d.a}|${d.b}`

/** adjacent cells separated by a wall; stone doorways and portcullises may stand anywhere */
export function canDoor (a: Cell, b: Cell, d: Partial<Door> = {}): boolean {
  const [r1, c1] = rc(a)
  const [r2, c2] = rc(b)
  return inBoard(r1, c1) && inBoard(r2, c2) && Math.abs(r1 - r2) + Math.abs(c1 - c2) === 1 && (!!d.stone || !!d.portcullis || roomOf(a) !== roomOf(b))
}

export type Problem = 'noStairs' | 'manyStairs' | 'badPiece' | 'badDoor' | 'noWandering' | 'noName'

/** where the quest is completed: its way out, else the stairs, else back where the heroes came in */
export const wayOut = (m: Mission): Cell | undefined =>
  m.exit ?? m.pieces.find(p => p.type === 'stairs')?.at ?? (m.neighbours ? undefined : m.start)

export function problems (m: Mission): Problem[] {
  const out: Problem[] = []
  const stairs = m.pieces.filter(p => p.type === 'stairs').length
  if (!m.name.trim()) out.push('noName')
  if (!stairs && !m.start) out.push('noStairs')
  if (stairs > 1) out.push('manyStairs')
  if (m.pieces.some(p => !canPlace(m, p))) out.push('badPiece')
  if (m.doors.some(d => !canDoor(d.a, d.b, d))) out.push('badDoor')
  if (m.wandering && defOf(m, m.wandering)?.kind !== 'monster') out.push('noWandering')
  return out
}

/** where the edge door of a square leads: the mirrored square of the map beyond; a corner can have two */
export function linksAt (m: Mission, id: Cell): { dir: Dir, map: string, at: Cell }[] {
  if (!m.entries?.includes(id)) return []
  const [r, c] = rc(id)
  const sides: [Dir, boolean, Cell][] = [
    ['up', r === 1, cell(ROWS, c)], ['down', r === ROWS, cell(1, c)],
    ['left', c === 1, cell(r, COLS)], ['right', c === COLS, cell(r, 1)]
  ]
  return sides.flatMap(([dir, on, at]) => on && m.neighbours?.[dir] ? [{ dir, map: m.neighbours[dir]!, at }] : [])
}
