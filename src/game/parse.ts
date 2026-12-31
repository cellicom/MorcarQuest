/* Trust boundary: files picked by the user and data read back from storage */
import { convertLegacy } from './legacy.ts'
import { defOf, DIFFICULTIES, emptyMission, rc, inBoard, type Mission } from './mission.ts'

const isObj = (v: unknown): v is Record<string, any> => typeof v === 'object' && v !== null && !Array.isArray(v)
const isCell = (v: unknown) => typeof v === 'string' && /^\d+-\d+$/.test(v) && inBoard(...rc(v))

export function parseMission (data: unknown): Mission {
  if (!isObj(data)) throw new Error('not a mission')
  if (data.version !== 2) {
    if (!isObj(data.cells) || !isObj(data.rooms)) throw new Error('not a mission')
    return parseMission(convertLegacy(data).mission)
  }
  const m: Mission = { ...emptyMission(), ...JSON.parse(JSON.stringify(data)) }
  // quests saved by an earlier version could open secret doors from a treasure search: now only the dedicated search does
  if (isObj(m.events)) {
    for (const [key, list] of Object.entries(m.events)) {
      if (Array.isArray(list)) m.events[key] = list.filter(a => (a?.type as string) !== 'secretDoor')
    }
  }
  const tables = (v: unknown) => isObj(v) && Object.values(v).every(t => isObj(t) && Object.values(t).every(s => typeof s === 'string'))
  const ok = (m.difficulty === undefined || DIFFICULTIES.includes(m.difficulty)) &&
    (m.lang === undefined || m.lang === 'it' || m.lang === 'en') &&
    (m.translations === undefined || tables(m.translations)) &&
    [m.pieces, m.doors, m.searches].every(Array.isArray) &&
    [m.events, m.roomTexts, m.custom].every(isObj) &&
    [m.name, m.description, m.wandering].every(v => typeof v === 'string') &&
    Object.values(m.custom).every(c => isObj(c) && typeof c.img === 'string' && ['monster', 'npc'].includes(c.kind) &&
      [c.move, c.atk, c.def, c.hp, c.mp].every(Number.isFinite)) &&
    Object.values(m.roomTexts).every(v => typeof v === 'string') &&
    m.pieces.every(p => isObj(p) && typeof p.id === 'string' && isCell(p.at) && [0, 90, 180, 270].includes(p.rot) && defOf(m, p.type)) &&
    m.doors.every(d => isObj(d) && isCell(d.a) && isCell(d.b)) &&
    (m.start === undefined || isCell(m.start)) &&
    (m.starts === undefined || (Array.isArray(m.starts) && m.starts.every(isCell))) &&
    (m.exit === undefined || isCell(m.exit)) &&
    (m.teleports === undefined || (isObj(m.teleports) && Object.values(m.teleports).every(isCell))) &&
    (m.entries === undefined || (Array.isArray(m.entries) && m.entries.every(isCell))) &&
    (m.neighbours === undefined || (isObj(m.neighbours) && Object.values(m.neighbours).every(v => typeof v === 'string'))) &&
    m.searches.every(isCell) &&
    Object.values(m.events).every(list => Array.isArray(list) && list.every(a => isObj(a) &&
      (a.type === 'message' ? typeof a.text === 'string' : a.type === 'revealDoor' ? typeof a.door === 'string' : a.type === 'revealAll')))
  if (!ok) throw new Error('invalid mission')
  return m
}
