/* Converter from the old mission format (one record per cell) */
import { CATALOG, type Creature, type Def } from './catalog.ts'
import { canDoor, cell, doorKey, emptyMission, makeDoor, rc, type Action, type Mission, type Rot, type Trigger } from './mission.ts'

const RENAMED: Record<string, string> = { small: 'block', large: 'block2', hole: 'pit' }
const TRIGGERS: Trigger[] = ['reveal', 'find', 'defeated', 'end']

export function convertLegacy (old: any): { mission: Mission, warnings: string[] } {
  const m = emptyMission()
  const warnings: string[] = []
  m.name = String(old.name ?? '')
  m.description = String(old.description ?? '')
  m.wandering = String(old.wandering_monster || 'orc')

  const custom = (type: string, kind: 'monster' | 'npc', src: any) => {
    if (!src) return
    const s: Creature = {
      kind, name: String(src.name ?? type), img: String(src.icon), boss: !!src.isBoss,
      move: Number(src.move) || 0, atk: Number(src.atk) || 0, def: Number(src.def) || 0, hp: Number(src.hp) || 1, mp: Number(src.mp) || 0
    }
    const base = Object.hasOwn(CATALOG, type) ? CATALOG[type] : undefined
    const same = base?.stats && !s.boss && base.img === s.img &&
      (['move', 'atk', 'def', 'hp', 'mp'] as const).every(k => base.stats![k] === s[k])
    if (!same) m.custom[type] = s
  }
  for (const [type, src] of Object.entries(old.monsters ?? {})) custom(type, 'monster', src)
  for (const [type, src] of Object.entries(old.npc ?? {})) custom(type, 'npc', src)

  const add = (type: string, at: string, o: any = {}) => {
    const id = RENAMED[type] ?? type
    const def: Def | undefined = Object.hasOwn(CATALOG, id) ? CATALOG[id] : undefined
    if (!def && !Object.hasOwn(m.custom, id)) return warnings.push(`${at}: unknown piece "${type}"`)
    let rot = Number(o.rotate) || 0
    if (def && Array.isArray(def.img)) rot += o.orientation === 'vertical' ? 90 : 0
    m.pieces.push({ id: `p${m.pieces.length + 1}`, type: id, at, rot: (rot % 360) as Rot })
  }

  const secretAt = new Set<string>()
  const addDoor = (at: string, src: any, secret: boolean) => {
    let targets: string[] = ([] as string[]).concat(src.to ?? []).filter(Boolean)
    if (!targets.length) {
      const [r, c] = rc(at)
      const side: Record<string, string> = { top: cell(r - 1, c), bottom: cell(r + 1, c), left: cell(r, c - 1), right: cell(r, c + 1) }
      if (side[src.position]) targets = [side[src.position]]
    }
    const to = targets.find(t => canDoor(at, t))
    if (!to) return warnings.push(`${at}: door without an adjacent target (${targets.join(', ')})`)
    if (targets.length > 1) warnings.push(`${at}: door had several targets, kept ${to}`)
    const door = makeDoor(at, to, { ...(secret && { secret }), ...(src.locked && { locked: true }) })
    if (secret) secretAt.add(at)
    if (!m.doors.some(d => doorKey(d) === doorKey(door))) m.doors.push(door)
  }

  const cells: [string, any][] = Object.entries(old.cells ?? {})
  for (const [at, c] of cells) {
    // the old "type" says which field is current: the others may be leftovers
    if (c.type === 'monster' && c.monster) add(c.monster, at)
    if (c.type === 'npc' && c.npc) add(c.npc, at)
    if (c.type === 'trap' && c.trap) add(c.trap, at)
    if (c.type === 'forniture' && c.forniture?.type) add(c.forniture.type, at, c.forniture)
    if (c.type === 'block' && c.block?.type) add(c.block.type, at, c.block)
    if (c.door?.type) addDoor(at, c.door, false)
    if (c.secretDoor?.type) addDoor(at, c.secretDoor, true)
    if (c.canFind === true) m.searches.push(at)
  }

  for (const [at, c] of cells) {
    for (const on of TRIGGERS) {
      const actions: Action[] = []
      // secret doors are found by searching for them: the old "treasure search opens it" notes are dropped
      if ((c.event?.[on] ?? []).some((a: any) => a.type === 'add' && secretAt.has(a.target))) {
        warnings.push(`${at}: dropped the ${on} event that opened a secret door`)
        if (on === 'find') m.searches = m.searches.filter(id => id !== at)
        continue
      }
      for (const a of c.event?.[on] ?? []) {
        if (a.type === 'none') continue
        if ((a.type === 'message' || a.type === 'reveal') && a.target) actions.push({ type: 'message', text: String(a.target) })
        else warnings.push(`${at}: dropped "${a.type}" action on ${on}`)
      }
      if (actions.length) m.events[`${on}@${at}`] = actions
    }
  }
  for (const [room, r] of Object.entries<any>(old.rooms ?? {})) if (r.reveal) m.roomTexts[room] = String(r.reveal)

  if (old.start && !m.pieces.some(p => p.type === 'stairs')) add('stairs', old.start)
  return { mission: m, warnings }
}
