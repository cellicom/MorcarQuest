/* Game rules. No UI here: functions change the Game and return what the UI has to show. */
import { CLASSES } from './catalog.ts'
import { cell, cellsOf, COLS, defOf, doorKey, inBoard, rc, roomCells, roomOf, ROWS, type Cell, type Dir, type Door, type Mission, type Piece, type Trigger, wayOut } from './mission.ts'

export interface Hero { name: string, cls: string, avatar: string, alive: boolean, canSearch: boolean, at?: Cell }
export type NoticeKind = 'start' | 'room' | 'reveal' | 'find' | 'defeated' | 'end' | 'attack' | 'turn' | 'move' | 'dice' | 'message'
export interface Notice { kind: NoticeKind, text: string, room?: string }

/** a log entry drawn with pictures: plain strings are numbers and squares; hero -1 is Morcar */
export type LogPart = string | { icon: string } | { hero: number } | { type: string }

export interface Game {
  mission: Mission
  heroes: Hero[]
  /** index of the active hero, -1 for Morcar */
  turn: number
  visible: Record<Cell, true>
  searched: Record<Cell, true>
  /** secret doors (by key) and traps (by piece id) discovered so far */
  found: Record<string, true>
  unlocked: Record<string, true>
  /** doors that have been opened (by key) */
  opened: Record<string, true>
  dead: Record<string, true>
  /** current points of bosses, NPCs and wounded monsters */
  points: Record<string, { hp: number, mp: number }>
  log: (Notice & { time: number, parts?: LogPart[] })[]
  /** linked maps already left, by quest name: what stays known when the heroes come back */
  maps?: Record<string, Pick<Game, 'visible' | 'searched' | 'found' | 'unlocked' | 'opened'>>
}

export const newHero = (cls: string, name: string): Hero =>
  ({ name, cls, avatar: `heroes/${CLASSES[cls].img}`, alive: true, canSearch: true })

export const isVisible = (g: Game, id: Cell) => g.visible[id] === true
export const pieceVisible = (g: Game, p: Piece) => !g.dead[p.id] && cellsOf(g.mission, p).some(id => isVisible(g, id)) &&
  (defOf(g.mission, p.type)!.kind !== 'trap' || g.found[p.id] === true)
export const doorVisible = (g: Game, d: Door) => (!d.secret || g.found[doorKey(d)]) && (isVisible(g, d.a) || isVisible(g, d.b))
/** a door stays closed until opened, even when both sides are already known */
export const doorClosed = (g: Game, d: Door) => !g.opened[doorKey(d)]

/** a door is opened by the active hero standing next to it */
export const canOpen = (g: Game, d: Door) => !d.fake && [d.a, d.b].includes(g.heroes[g.turn]?.at ?? '')

const blocked = (g: Game, id: Cell) =>
  g.mission.pieces.some(p => defOf(g.mission, p.type)?.kind === 'block' && cellsOf(g.mission, p).includes(id))

function note (g: Game, out: Notice[], n: Notice) {
  out.push(n)
  g.log.unshift({ ...n, time: Date.now() })
}

function fire (g: Game, on: Trigger, at: Cell, out: Notice[]) {
  for (const a of g.mission.events[`${on}@${at}`] ?? []) {
    // the same event can sit on several squares: once per move is enough
    if (a.type === 'message') {
      if (!out.some(n => n.text === a.text)) note(g, out, { kind: on === 'traps' ? 'find' : on, text: a.text })
    } else if (a.type === 'revealDoor') {
      g.found[a.door] = true
      if (!a.open) continue
      g.opened[a.door] = true
      for (const side of a.door.split('|')) if (!isVisible(g, side)) enter(g, side, out)
    }
    else revealAll(g, out)
  }
}

/** every room with something in it and the whole corridor, with all the doors open */
function revealAll (g: Game, out: Notice[]) {
  const doors = g.mission.doors.filter(d => !d.secret && !d.fake)
  for (const d of doors) g.opened[doorKey(d)] = true
  const rooms = new Set([...g.mission.pieces.map(p => roomOf(p.at)), ...doors.flatMap(d => [roomOf(d.a), roomOf(d.b)])])
  const cells: Cell[] = []
  for (let r = 1; r <= ROWS; r++) for (let c = 1; c <= COLS; c++) if (!roomOf(cell(r, c)) || rooms.has(roomOf(cell(r, c)))) cells.push(cell(r, c))
  show(g, cells, out)
}

function show (g: Game, cells: Cell[], out: Notice[]) {
  const fresh = cells.filter(id => !isVisible(g, id))
  for (const id of fresh) g.visible[id] = true
  for (const id of fresh) fire(g, 'reveal', id, out)
  for (const p of g.mission.pieces) {
    const def = defOf(g.mission, p.type)!
    if ((def.boss || def.kind === 'npc') && !g.points[p.id] && pieceVisible(g, p)) {
      g.points[p.id] = { hp: def.stats!.hp, mp: def.stats!.mp }
    }
  }
}

function showRoom (g: Game, room: string, out: Notice[]) {
  const cells = roomCells(room)
  const first = !cells.some(id => isVisible(g, id))
  const text = g.mission.roomTexts[room]
  if (first && text) note(g, out, { kind: 'room', text, room })
  show(g, cells, out)
}

export type { Dir }
export const DIRS: Record<Dir, [number, number]> = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] }

const corridor = (r: number, c: number) => inBoard(r, c) && !roomOf(cell(r, c))

/** the square beside this one, if the corridor is two squares wide for a stretch in that direction */
function beside (r: number, c: number, [dr, dc]: [number, number]): [number, number] | null {
  for (const side of [1, -1]) {
    const [pr, pc] = [Math.abs(dc) * side, Math.abs(dr) * side]
    const pair = (k: number) => corridor(r + dr * k, c + dc * k) && corridor(r + dr * k + pr, c + dc * k + pc)
    let length = 0
    if (pair(0)) {
      length = 1
      for (let k = 1; pair(k); k++) length++
      for (let k = -1; pair(k); k--) length++
    }
    // three in a row: less than that is just a crossing
    if (length >= 3) return [r + pr, c + pc]
  }
  return null
}

/** cells in line of sight along the corridor; a blocked square is seen but stops the view */
function sight (g: Game, from: Cell, dirs = Object.keys(DIRS) as Dir[]): Cell[] {
  const seen = new Set<Cell>([from])
  for (const dir of dirs) {
    const [dr, dc] = DIRS[dir]
    const walk = (r: number, c: number, widen: boolean) => {
      for (;;) {
        const other = widen ? beside(r, c, DIRS[dir]) : null
        if (other) {
          // a wide corridor is seen on both lanes at once
          widen = false
          seen.add(cell(...other))
          walk(...other, false)
        }
        if (blocked(g, cell(r, c))) return
        r += dr
        c += dc
        if (!corridor(r, c)) return
        seen.add(cell(r, c))
      }
    }
    walk(...rc(from), true)
  }
  return [...seen]
}

export function revealCorridor (g: Game, from: Cell, dirs?: Dir[]): Notice[] {
  const out: Notice[] = []
  show(g, sight(g, from, dirs), out)
  return out
}

/** directions in which the view can be extended from a corridor cell */
export function arrows (g: Game, from: Cell): Dir[] {
  if (roomOf(from) || !isVisible(g, from) || blocked(g, from)) return []
  const [r, c] = rc(from)
  return (Object.keys(DIRS) as Dir[]).filter(d => {
    const [nr, nc] = [r + DIRS[d][0], c + DIRS[d][1]]
    return nr >= 1 && nr <= ROWS && nc >= 1 && nc <= COLS && !roomOf(cell(nr, nc)) && !isVisible(g, cell(nr, nc))
  })
}

function enter (g: Game, id: Cell, out: Notice[]) {
  if (roomOf(id)) showRoom(g, roomOf(id), out)
  else out.push(...revealCorridor(g, id))
}

/**
 * The whole party goes through an edge door into another map. Explored squares, doors, traps and
 * treasures are remembered; every monster is back in its place, as the book says.
 * shortcut: one map on screen, so the heroes cannot split up between maps
 */
export function travel (g: Game, next: Mission, at: Cell): Notice[] {
  const out: Notice[] = []
  const { visible, searched, found, unlocked, opened } = g
  g.maps = { ...g.maps, [g.mission.name]: { visible, searched, found, unlocked, opened } }
  const kept = g.maps[next.name]
  g.mission = JSON.parse(JSON.stringify({ ...next, difficulty: g.mission.difficulty }))
  Object.assign(g, kept ?? { visible: {}, searched: {}, found: {}, unlocked: {}, opened: {} }, { dead: {}, points: {} })
  if (!kept) note(g, out, { kind: 'start', text: next.description })
  enter(g, at, out)
  for (const h of g.heroes) h.at = undefined
  placeHeroes(g, at)
  return out
}

export function openDoor (g: Game, d: Door): Notice[] {
  const out: Notice[] = []
  if (d.locked) g.unlocked[doorKey(d)] = true
  g.opened[doorKey(d)] = true
  for (const side of [d.a, d.b]) if (!isVisible(g, side)) enter(g, side, out)
  return out
}

export function newGame (mission: Mission, heroes: Hero[], random = Math.random): { game: Game, notices: Notice[] } {
  const game: Game = {
    mission: JSON.parse(JSON.stringify(mission)),
    heroes: heroes.map(h => ({ ...h, alive: true, canSearch: true, at: undefined })),
    turn: 0, visible: {}, searched: {}, found: {}, unlocked: {}, opened: {}, dead: {}, points: {}, log: []
  }
  const notices: Notice[] = []
  note(game, notices, { kind: 'start', text: mission.description })
  const stairs = game.mission.pieces.find(p => p.type === 'stairs')
  const start = game.mission.start ?? stairs?.at
  if (start) enter(game, start, notices)
  placeHeroes(game, undefined, random)
  return { game, notices }
}

/** spends the hero's action and returns the room, or the stretch of corridor in sight, that they search */
function searchArea (g: Game): Cell[] | null {
  const hero = g.heroes[g.turn]
  if (!hero?.canSearch || !hero.at) return null
  hero.canSearch = false
  return roomOf(hero.at) ? roomCells(roomOf(hero.at)) : sight(g, hero.at).filter(id => isVisible(g, id))
}

/** looks for the quest's treasures in the room, or in the stretch of corridor in sight */
export function searchTreasure (g: Game): Notice[] {
  const out: Notice[] = []
  const area = searchArea(g)
  if (!area) return out
  for (const id of g.mission.searches) {
    if (!area.includes(id) || g.searched[id]) continue
    g.searched[id] = true
    fire(g, 'find', id, out)
  }
  return out
}

/** returns how many traps are there, plus what the quest says about chests and furniture */
export function searchTraps (g: Game): { found: number, notices: Notice[] } {
  const notices: Notice[] = []
  const area = searchArea(g)
  if (!area) return { found: 0, notices }
  const traps = g.mission.pieces.filter(p => defOf(g.mission, p.type)!.kind === 'trap' && cellsOf(g.mission, p).some(id => area.includes(id)))
  for (const p of traps) g.found[p.id] = true
  for (const id of area) fire(g, 'traps', id, notices)
  return { found: traps.length, notices }
}

/** returns how many secret doors are there; finding one does not open it */
export function searchSecretDoors (g: Game): number {
  const area = searchArea(g)
  if (!area) return 0
  const doors = g.mission.doors.filter(d => d.secret && !d.hidden && (area.includes(d.a) || area.includes(d.b)))
  for (const d of doors) g.found[doorKey(d)] = true
  return doors.length
}

const isCreature = (g: Game, p: Piece) => ['monster', 'npc'].includes(defOf(g.mission, p.type)!.kind)

/** the monster or character standing on a revealed square */
export const creatureAt = (g: Game, id: Cell) =>
  g.mission.pieces.find(p => p.at === id && isCreature(g, p) && pieceVisible(g, p))

/** revealed, without blocks, furniture (stairs allowed), heroes or creatures */
function isFree (g: Game, id: Cell) {
  const solid = g.mission.pieces.some(p => p.type !== 'stairs' && !defOf(g.mission, p.type)!.floor &&
    ['block', 'furniture'].includes(defOf(g.mission, p.type)!.kind) && cellsOf(g.mission, p).includes(id))
  return isVisible(g, id) && !solid && !creatureAt(g, id) && !g.heroes.some(h => h.alive && h.at === id)
}

const PASSAGES = /^(icetunnel|trapdoor|spiralstairs)/

/** moves the hero; a trap door, ice tunnel or spiral stairs leads straight to its twin, uncovering it. null: cannot move */
export function moveHero (g: Game, hero: Hero, to: Cell): Notice[] | null {
  if (!isFree(g, to)) return null
  const out: Notice[] = []
  const on = (id: Cell) => g.mission.pieces.find(p => PASSAGES.test(p.type) && cellsOf(g.mission, p).includes(id))
  const mouth = on(to)
  const twin = mouth && on(hero.at!) !== mouth && g.mission.pieces.find(p => p.type === mouth.type && p !== mouth)
  hero.at = to
  if (twin) {
    if (!isVisible(g, twin.at)) enter(g, twin.at, out)
    hero.at = cellsOf(g.mission, twin).find(id => isFree(g, id)) ?? to
  }
  return out
}

export function moveCreature (g: Game, pieceId: string, to: Cell): boolean {
  const p = g.mission.pieces.find(x => x.id === pieceId)
  if (!p || g.dead[pieceId] || !isFree(g, to)) return false
  // its "defeated" text travels with it
  const text = g.mission.events[`defeated@${p.at}`]
  if (text) {
    delete g.mission.events[`defeated@${p.at}`]
    g.mission.events[`defeated@${to}`] = text
  }
  p.at = to
  return true
}

/** take a creature off the board, firing its "defeated" event */
export function removeCreature (g: Game, pieceId: string): Notice[] {
  const p = g.mission.pieces.find(x => x.id === pieceId)
  const out: Notice[] = []
  if (!p || g.dead[pieceId]) return out
  g.dead[pieceId] = true
  fire(g, 'defeated', p.at, out)
  delete g.mission.events[`defeated@${p.at}`] // whoever stands here later must not repeat it
  return out
}

/** put a new monster on a free square */
export function addMonster (g: Game, type: string, at: Cell): Piece | null {
  if (defOf(g.mission, type)?.kind !== 'monster' || !isFree(g, at)) return null
  const piece: Piece = { id: `w${Date.now().toString(36)}-${g.mission.pieces.length}`, type, at, rot: 0 }
  g.mission.pieces.push(piece)
  return piece
}

/**
 * The quest's wandering monster appears next to the active hero and attacks at once.
 * With no free square next to them it goes as close as possible, in the same room.
 */
export function wanderingMonster (g: Game, random = Math.random): { piece: Piece, hero: Hero, adjacent: boolean, attack: number[] } | null {
  const hero = g.heroes[g.turn]
  if (!hero?.at) return null
  const [r, c] = rc(hero.at)
  const free = Object.keys(g.visible)
    .filter(id => roomOf(id) === roomOf(hero.at!) && isFree(g, id))
    .map(id => ({ id, far: Math.abs(rc(id)[0] - r) + Math.abs(rc(id)[1] - c) }))
  if (!free.length) return null
  const nearest = Math.min(...free.map(f => f.far))
  const spots = free.filter(f => f.far === nearest)
  const piece = addMonster(g, g.mission.wandering, spots[Math.floor(random() * spots.length)].id)
  if (!piece) return null
  const dice = defOf(g.mission, piece.type)!.stats!.atk
  return { piece, hero, adjacent: nearest === 1, attack: Array.from({ length: dice }, () => Math.floor(random() * 6) + 1) }
}

/** heroes without a position start on the stairs, or around the quest's starting square */
export function placeHeroes (g: Game, from?: Cell, random = Math.random) {
  if (!from && g.mission.starts) {
    const corners = g.mission.starts.slice(0, 4)
    const fifth = g.mission.starts[4]
    g.heroes.forEach((h, i) => { h.at ??= i < 4 ? corners.splice(Math.floor(random() * corners.length), 1)[0] : fifth })
  }
  const stairs = g.mission.pieces.find(p => p.type === 'stairs')
  const anchor = from ?? g.mission.start ?? stairs?.at
  if (!anchor) return
  const [r, c] = rc(anchor)
  const far = (id: Cell) => Math.abs(rc(id)[0] - r) + Math.abs(rc(id)[1] - c)
  // the stairs hold four: a fifth hero stands next to them
  const cells = [
    ...(!from && !g.mission.start && stairs ? cellsOf(g.mission, stairs) : []),
    ...[...(roomOf(anchor) ? roomCells(roomOf(anchor)) : Object.keys(g.visible).filter(id => !roomOf(id)))].sort((x, y) => far(x) - far(y))
  ]
  for (const h of g.heroes) h.at ??= cells.find(id => isFree(g, id))
}

/** pass through a magic door: two red dice choose the square */
export function teleport (g: Game, hero: Hero, random = Math.random): { roll: number, occupied: boolean, notices: Notice[] } | null {
  const die = () => Math.floor(random() * 6) + 1
  const roll = die() + die()
  const to = g.mission.teleports?.[roll]
  if (!to) return null
  const notices: Notice[] = []
  enter(g, to, notices)
  const occupied = !!creatureAt(g, to) || g.heroes.some(h => h !== hero && h.alive && h.at === to)
  hero.at = to
  return { roll, occupied, notices }
}

/** change the points of a monster or character; at 0 hp it leaves the board */
export function addPoints (g: Game, pieceId: string, stat: 'hp' | 'mp', delta: number): Notice[] {
  const p = g.mission.pieces.find(x => x.id === pieceId)
  const out: Notice[] = []
  const stats = p && defOf(g.mission, p.type)?.stats
  if (!p || !stats || g.dead[pieceId]) return out
  // ordinary monsters get their counter the first time they are hurt
  const points = (g.points[pieceId] ??= { hp: stats.hp, mp: stats.mp })
  points[stat] = Math.max(0, points[stat] + delta)
  if (stat === 'hp' && points.hp === 0) return removeCreature(g, pieceId)
  return out
}

export function finish (g: Game): Notice[] {
  const out: Notice[] = []
  const at = wayOut(g.mission)
  if (at) fire(g, 'end', at, out)
  return out
}

export function nextTurn (g: Game) {
  let t = g.turn === -1 ? 0 : g.turn + 1
  while (t < g.heroes.length && !g.heroes[t].alive) t++
  g.turn = t < g.heroes.length ? t : -1
  if (g.turn >= 0) g.heroes[g.turn].canSearch = true
}
