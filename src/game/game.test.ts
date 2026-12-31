import { describe, expect, it } from 'vitest'
import Q00 from '../missions/base/Q00.json'
import Q01 from '../missions/base/Q01.json'
import Q02 from '../missions/base/Q02.json'
import Q05 from '../missions/base/Q05.json'
import Q06 from '../missions/base/Q06.json'
import Q10 from '../missions/base/Q10.json'
import Q12 from '../missions/base/Q12.json'
import { travel, isVisible, addMonster, addPoints, arrows, teleport, canOpen, doorClosed, searchSecretDoors, wanderingMonster, finish, moveCreature, moveHero, removeCreature, newGame, newHero, nextTurn, openDoor, pieceVisible, revealCorridor, searchTraps, searchTreasure, doorVisible } from './engine.ts'
import { convertLegacy } from './legacy.ts'
import { canDoor, canPlace, cellsOf, emptyMission, makeDoor, problems, defOf, roomOf, retext, setTr, tr, linksAt, wayOut, type Mission, type Piece } from './mission.ts'
import { parseMission } from './parse.ts'
import C01 from '../missions/company/C01.json'
import C02 from '../missions/company/C02.json'
import C03 from '../missions/company/C03.json'
import C04 from '../missions/company/C04.json'

const BUILTIN_MAPS = [C01, C02, C03, C04].map(parseMission)

const m1 = parseMission(Q01)
const m2 = parseMission(Q02)
const piece = (type: string, at: string, rot: Piece['rot'] = 0, id = type + at): Piece => ({ id, type, at, rot })
const heroes = () => [newHero('barbarian', 'a'), newHero('dwarf', 'b')]
const mission = (extra: Partial<Mission>): Mission => ({ ...emptyMission(), name: 't', ...extra })

describe('placement', () => {
  it('covers all cells of a big piece, rotated too', () => {
    const m = emptyMission()
    expect(cellsOf(m, piece('table', '2-2'))).toEqual(['2-2', '2-3', '2-4', '3-2', '3-3', '3-4'])
    expect(cellsOf(m, piece('table', '2-2', 90))).toEqual(['2-2', '2-3', '3-2', '3-3', '4-2', '4-3'])
  })
  it('refuses overlap, walls and the outside', () => {
    const m = mission({ pieces: [piece('table', '2-2')] })
    expect(canPlace(m, piece('chest', '3-4'))).toBe(false)
    expect(canPlace(m, piece('chest', '4-4'))).toBe(true)
    expect(canPlace(m, piece('bookcase', '4-4'))).toBe(false) // crosses into the next room
    expect(canPlace(m, piece('table', '19-26'))).toBe(false)
  })
  it('allows doors only through a wall, in a stable order', () => {
    expect(canDoor('3-5', '3-6')).toBe(true)
    expect(canDoor('3-3', '3-4')).toBe(false)
    expect(canDoor('3-5', '3-7')).toBe(false)
    expect(makeDoor('3-6', '3-5')).toEqual({ a: '3-5', b: '3-6' })
  })
})

describe('built-in missions', () => {
  const all = Object.values(import.meta.glob('../missions/**/*.json', { eager: true, import: 'default' })).map(parseMission)
  it('lets figures and furniture sit on a floor tile', () => {
    const m = { ...emptyMission(), pieces: [{ id: 'p1', type: 'surface', at: '15-19', rot: 0 as const }, { id: 'p2', type: 'orc', at: '16-20', rot: 0 as const }] }
    expect(m.pieces.every(p => canPlace(m, p))).toBe(true)
  })

  it('has every quest of the books, all valid and with every piece in place', () => {
    expect(all).toHaveLength(108)
    expect(new Set(all.map(m => m.name)).size).toBe(108)
    for (const m of all) {
      expect([m.name, problems(m)]).toEqual([m.name, []])
      expect(m.pieces.filter(p => !canPlace(m, p))).toEqual([])
      expect(m.doors.filter(d => !canDoor(d.a, d.b, d))).toEqual([])
    }
  })
  it('finds a secret door only by searching for it, then a hero next to it opens it', () => {
    const { game } = newGame(m2, heroes())
    const secret = m2.doors.find(d => d.secret)!
    openDoor(game, makeDoor('16-9', '16-10'))
    game.heroes[0].at = '18-9'
    expect(doorVisible(game, secret)).toBeFalsy()
    expect(searchSecretDoors(game)).toBe(1)
    expect([doorVisible(game, secret), doorClosed(game, secret)]).toEqual([true, true])
    expect(game.heroes[0].canSearch).toBe(false)
    expect(canOpen(game, secret)).toBe(false) // still far from it
    game.heroes[0].at = secret.b
    expect(canOpen(game, secret)).toBe(true)
    openDoor(game, secret)
    expect(doorClosed(game, secret)).toBe(false)
    expect(game.visible[secret.a]).toBe(true)
  })
  it('has a way to end every quest: one stairway or an exit', () => {
    for (const m of all.filter(x => !x.neighbours)) expect([m.name, m.exit ? 0 : m.pieces.filter(p => p.type === 'stairs').length]).toEqual([m.name, m.exit ? 0 : 1])
  })
  it('tells once an event that several squares share', () => {
    const k5 = all.find(m => m.name === '5. Il Salone dei Re dei Nani')!
    const { game } = newGame(k5, heroes())
    const texts = openDoor(game, k5.doors.find(d => d.a === '8-16')!).map(n => n.text)
    expect(texts).toHaveLength(new Set(texts).size)
    expect(k5.doors.filter(d => ['8-10', '12-10', '8-16', '10-16', '12-16'].includes(d.a)).every(d => !doorClosed(game, d))).toBe(true)
  })
  it('starts in a corridor and ends at the exit', () => {
    const k1 = all.find(m => m.name === '1. La Grande Porta')!
    const { game } = newGame(k1, heroes())
    expect(game.heroes.every(h => h.at)).toBe(true)
    expect(finish(game).map(n => n.kind)).toEqual(['end'])
  })
})

describe('special quest rules', () => {
  it('opens the whole map when Sir Ragnar is found', () => {
    const { game } = newGame(m2, heroes())
    openDoor(game, makeDoor('12-7', '12-8'))
    expect(game.visible['12-6']).toBe(true)
    expect(game.visible['4-20']).toBe(true)
    expect(m2.doors.filter(d => !d.secret).every(d => !doorClosed(game, d))).toBe(true)
    expect(doorVisible(game, m2.doors.find(d => d.secret)!)).toBeFalsy()
  })
  it('keeps the door behind the throne hidden until the treasure search', () => {
    const { game } = newGame(parseMission(Q05), heroes())
    openDoor(game, makeDoor('8-1', '8-2'))
    game.heroes[0].at = '8-4'
    expect(searchSecretDoors(game)).toBe(0)
    nextTurn(game)
    game.heroes[1].at = '8-3'
    searchTreasure(game)
    expect(game.found['8-5|8-6']).toBe(true)
  })
  it('reports trapped chests to who searches for traps', () => {
    const { game } = newGame(m2, heroes())
    openDoor(game, makeDoor('10-3', '11-3'))
    game.heroes[0].at = '11-3'
    const { found, notices } = searchTraps(game)
    expect([found, notices.length]).toEqual([0, 1])
  })
  it('starts in the cell, not on the stairs', () => {
    const { game } = newGame(parseMission(Q06), heroes())
    expect(game.heroes.map(h => roomOf(h.at!))).toEqual(game.heroes.map(() => roomOf('11-6')))
    expect(game.visible['11-6']).toBe(true)
  })
  it('sends heroes where the dice say', () => {
    const { game } = newGame(parseMission(Q10), heroes())
    const jump = teleport(game, game.heroes[0], () => 0.5)!
    expect([jump.roll, game.heroes[0].at, jump.occupied]).toEqual([8, '3-17', false])
    expect(game.visible['3-17']).toBe(true)
  })
  it('never opens a false door', () => {
    const m = parseMission(Q12)
    const { game } = newGame(m, heroes())
    const fake = m.doors.find(d => d.fake)!
    game.heroes[0].at = fake.a
    expect(canOpen(game, fake)).toBe(false)
  })
})

describe('play', () => {
  it('starts in the room with the stairs', () => {
    const { game } = newGame(m1, heroes())
    expect(game.visible['15-2']).toBe(true)
    expect(game.visible['1-1']).toBeUndefined()
  })
  it('starts in a corridor without crashing and a block stops the view', () => {
    const m = mission({ pieces: [piece('stairs', '10-18'), piece('block2', '1-5')] })
    const { game } = newGame(m, heroes())
    expect(game.visible['10-18']).toBe(true)
    revealCorridor(game, '1-1', ['right'])
    expect([game.visible['1-5'], game.visible['1-6']]).toEqual([true, undefined])
    expect(arrows(game, '1-5')).toEqual([])
    expect(arrows(game, '1-1')).toEqual(['down'])
  })
  it('searches the whole room, once per hero and turn', () => {
    const m = mission({ pieces: [piece('stairs', '2-2')], searches: ['4-4', '4-5'], events: { 'find@4-4': [{ type: 'message', text: 'gold' }] } })
    const { game } = newGame(m, heroes())
    expect(searchTreasure(game).map(n => n.text)).toEqual(['gold'])
    expect([game.searched['4-5'], game.heroes[0].canSearch]).toEqual([true, false])
    nextTurn(game)
    expect(searchTreasure(game)).toEqual([])
  })
  it('sees both lanes of the wide corridor, up to what blocks each', () => {
    const { game } = newGame(mission({ pieces: [piece('stairs', '2-2'), piece('block', '4-14')] }), heroes())
    revealCorridor(game, '1-13', ['down'])
    expect(['6-13', '7-13', '2-14', '4-14', '5-14'].map(id => game.visible[id])).toEqual([true, true, true, true, undefined])
  })
  it('does not widen the view at a crossing', () => {
    const { game } = newGame(mission({ pieces: [piece('stairs', '2-2')] }), heroes())
    revealCorridor(game, '1-1', ['right'])
    expect([game.visible['1-26'], game.visible['2-13']]).toEqual([true, undefined])
  })
  it('skips dead heroes and passes to Morcar', () => {
    const { game } = newGame(m1, heroes())
    game.heroes[1].alive = false
    nextTurn(game)
    expect(game.turn).toBe(-1)
    nextTurn(game)
    expect(game.turn).toBe(0)
  })
  it('removes a defeated boss once and fires its event', () => {
    const { game } = newGame(m1, heroes())
    const boss = m1.pieces.find(p => p.type === 'verag')!
    game.visible = {}
    openDoor(game, makeDoor('9-13', '13-13'))
    expect(game.points[boss.id]).toEqual({ hp: 3, mp: 4 })
    addPoints(game, boss.id, 'mp', 1)
    expect(game.points[boss.id]).toEqual({ hp: 3, mp: 5 })
    expect(addPoints(game, boss.id, 'hp', -3).map(n => n.kind)).toEqual(['defeated'])
    expect(addPoints(game, boss.id, 'hp', -1)).toEqual([])
  })
})

describe('heroes and traps', () => {
  const m = mission({ pieces: [piece('stairs', '2-2'), piece('pit', '4-4'), piece('chest', '3-4'), piece('pit', '2-7')] })
  it('shows a trap only after searching the area where the hero is', () => {
    const { game } = newGame(m, heroes())
    const [, near, , far] = m.pieces
    expect(pieceVisible(game, near)).toBe(false)
    expect(searchTraps(game).found).toBe(1)
    expect([pieceVisible(game, near), pieceVisible(game, far)]).toEqual([true, false])
    expect(game.heroes[0].canSearch).toBe(false)
    nextTurn(game)
    game.heroes[1].at = '10-1'
    game.visible['10-1'] = true
    expect(searchTraps(game).found).toBe(0)
  })
  it('starts heroes on the stairs and moves them only to free revealed squares', () => {
    const { game } = newGame(m, heroes())
    const [a, b] = game.heroes
    expect([a.at, b.at]).toEqual(['2-2', '2-3'])
    expect(moveHero(game, a, '2-3')).toBeNull() // another hero
    expect(moveHero(game, a, '3-4')).toBeNull() // furniture
    expect(moveHero(game, a, '1-1')).toBeNull() // unrevealed
    expect(moveHero(game, a, '4-5')).toEqual([])
    expect(a.at).toBe('4-5')
  })
})

describe('linked passages and maps', () => {
  it('carries the hero to the twin mouth, uncovering it, and lets them in from another door', () => {
    const m = mission({ pieces: [piece('stairs', '2-2'), piece('trapdoor', '4-4', 0, 'a'), piece('trapdoor', '12-20', 0, 'b')], entries: ['19-1'] })
    const { game } = newGame(m, heroes())
    expect(isVisible(game, '12-20')).toBe(false)
    expect(moveHero(game, game.heroes[0], '4-4')).not.toBeNull()
    expect([game.heroes[0].at, isVisible(game, '12-20')]).toEqual(['12-20', true])
  })

  it('travels through edge doors, remembering the map but not the dead monsters', () => {
    const one = mission({ name: 'one', pieces: [piece('stairs', '2-2'), piece('orc', '4-4', 0, 'o')], entries: ['1-26'], neighbours: { right: 'two' } })
    const two = mission({ name: 'two', start: '1-1', pieces: [] })
    expect(linksAt(one, '1-26')).toEqual([{ dir: 'right', map: 'two', at: '1-1' }])
    const { game } = newGame(one, heroes())
    removeCreature(game, 'o')
    travel(game, two, '1-1')
    expect([game.mission.name, game.heroes[0].at, isVisible(game, '2-2')]).toEqual(['two', '1-1', false])
    travel(game, one, '1-26')
    expect([isVisible(game, '2-2'), game.dead.o, game.heroes[0].at]).toEqual([true, undefined, '1-26'])
  })

  it('the linked maps of the books match door for door', () => {
    const all = BUILTIN_MAPS.filter(m => m.neighbours)
    expect(all.length).toBe(4)
    for (const m of all) {
      for (const at of m.entries!) {
        const links = linksAt(m, at)
        expect(links.length, `${m.name} ${at}`).toBeGreaterThan(0)
        for (const l of links) expect(all.find(x => x.name === l.map)!.entries, `${m.name} ${at}`).toContain(l.at)
      }
    }
  })
})

describe('monsters', () => {
  it('moves and removes them, keeping the defeated text with its owner', () => {
    const m = mission({
      pieces: [piece('stairs', '2-2'), piece('orc', '4-4', 0, 'o'), piece('goblin', '4-5', 0, 'g')],
      events: { 'defeated@4-4': [{ type: 'message', text: 'gone' }] }
    })
    const { game } = newGame(m, heroes())
    expect(moveHero(game, game.heroes[0], '4-4')).toBeNull() // monster there
    expect(moveCreature(game, 'o', '4-5')).toBe(false) // another monster
    expect(moveCreature(game, 'o', '2-3')).toBe(false) // a hero
    expect(moveCreature(game, 'o', '4-2')).toBe(true)
    expect(moveCreature(game, 'g', '4-4')).toBe(true)
    expect(removeCreature(game, 'g')).toEqual([])
    expect(removeCreature(game, 'o').map(n => n.text)).toEqual(['gone'])
    expect(moveHero(game, game.heroes[0], '4-2')).toEqual([])
    expect(m.pieces[1].at).toBe('4-4') // the quest itself is untouched
  })
})

describe('wandering and added monsters', () => {
  const m = mission({ wandering: 'orc', pieces: [piece('stairs', '2-2')] })
  it('appears next to the active hero and attacks with its dice', () => {
    const { game } = newGame(m, heroes())
    game.heroes[0].at = '4-4'
    const call = wanderingMonster(game, () => 0)!
    expect([call.adjacent, call.attack.length, call.piece.type]).toEqual([true, 3, 'orc'])
    expect(['3-4', '4-3', '4-5']).toContain(call.piece.at)
    expect(m.pieces).toHaveLength(1)
  })
  it('goes as close as possible when surrounded, and never with Morcar to play', () => {
    const { game } = newGame(m, heroes())
    game.heroes[0].at = '4-4'
    for (const at of ['3-4', '4-3', '4-5']) addMonster(game, 'goblin', at)
    const call = wanderingMonster(game)!
    expect(call.adjacent).toBe(false)
    game.turn = -1
    expect(wanderingMonster(game)).toBeNull()
  })
  it('adds monsters on free squares and counts their wounds', () => {
    const { game } = newGame(m, heroes())
    expect(addMonster(game, 'mummy', '1-1')).toBeNull() // unrevealed
    expect(addMonster(game, 'table', '4-4')).toBeNull()
    const mummy = addMonster(game, 'mummy', '4-4')!
    addPoints(game, mummy.id, 'hp', -1)
    expect(game.points[mummy.id].hp).toBe(2)
    addPoints(game, mummy.id, 'hp', -2)
    expect(game.dead[mummy.id]).toBe(true)
  })
})

describe('doors', () => {
  it('opens only for the active hero standing next to it', () => {
    const { game } = newGame(mission({ pieces: [piece('stairs', '2-2')] }), heroes())
    const door = makeDoor('4-4', '4-5')
    game.heroes[0].at = '2-2'
    expect(canOpen(game, door)).toBe(false)
    game.heroes[0].at = '4-4'
    expect(canOpen(game, door)).toBe(true)
    game.turn = -1
    expect(canOpen(game, door)).toBe(false)
  })
})

describe('search and doors', () => {
  it('finds nothing from another room', () => {
    const { game } = newGame(mission({ pieces: [piece('stairs', '2-2')], searches: ['4-4'] }), heroes())
    game.heroes[0].at = '10-1'
    searchTreasure(game)
    expect(game.searched['4-4']).toBeUndefined()
  })
  it('keeps a door closed until opened, even with both sides in view', () => {
    const door = makeDoor('4-4', '4-5')
    const { game } = newGame(mission({ pieces: [piece('stairs', '2-2')], doors: [door] }), heroes())
    game.visible['4-4'] = game.visible['4-5'] = true
    expect(doorClosed(game, door)).toBe(true)
    openDoor(game, door)
    expect(doorClosed(game, door)).toBe(false)
  })
})

describe('languages', () => {
  const all = Object.values(import.meta.glob('../missions/**/*.json', { eager: true, import: 'default' })).map(parseMission)
  it('has every text of the original quest book in English', () => {
    for (const m of all) {
      const texts = [m.name, m.description, ...Object.values(m.events).flatMap(l => l.flatMap(a => a.type === 'message' ? [a.text] : [])),
        ...Object.values(m.roomTexts), ...Object.values(m.custom).map(c => c.name)]
      expect(texts.filter(s => !m.translations?.en || !Object.hasOwn(m.translations.en, s))).toEqual([])
    }
  })
  it('keeps a translation with its text when the original changes', () => {
    const m = mission({})
    setTr(m, 'en', 'ciao', 'hello')
    retext(m, 'ciao', 'ciao!')
    expect([tr(m, 'ciao!', 'en'), tr(m, 'constructor', 'en')]).toEqual(['hello', 'constructor'])
  })
})

describe('difficulty', () => {
  it('sets the Body Points of the enemies, not of the characters', () => {
    const hp = (difficulty: Mission['difficulty'], type: string) => defOf({ ...m2, difficulty }, type)!.stats!.hp
    expect(['easy', 'classic', 'hard'].map(d => hp(d as Mission['difficulty'], 'fimir'))).toEqual([1, 2, 3])
    expect([hp('easy', 'ragnar'), hp('hard', 'ragnar')]).toEqual([2, 2])
  })
  it('counts the wounds of a monster from the changed total', () => {
    const { game } = newGame(mission({ difficulty: 'hard', pieces: [piece('stairs', '2-2'), piece('orc', '4-4', 0, 'o')] }), heroes())
    addPoints(game, 'o', 'hp', -1)
    expect([game.points.o.hp, game.dead.o]).toEqual([1, undefined])
    expect(parseMission(game.mission).difficulty).toBe('hard')
  })
})

describe('input', () => {
  it('drops the old secret door actions from saved quests', () => {
    const old = { ...m2, events: { 'find@18-9': [{ type: 'secretDoor', door: 'x' }, { type: 'message', text: 'hi' }] } }
    expect(parseMission(old).events['find@18-9']).toEqual([{ type: 'message', text: 'hi' }])
  })
  it('keeps custom stats of a standard monster', () => {
    const { mission: m } = convertLegacy({ rooms: {}, cells: {}, monsters: { orc: { icon: 'Orc.png', move: 8, atk: 6, def: 2, hp: 1, mp: 2 } } })
    expect(defOf(m, 'orc')!.stats!.atk).toBe(6)
  })
  it('rejects creatures without numbers', () => {
    expect(() => parseMission({ ...m1, custom: { x: { kind: 'monster', img: 'Orc.png' } } })).toThrow()
  })
  it('accepts reactive (proxied) missions', () => {
    const proxy = new Proxy(m1, {})
    expect(newGame(proxy, heroes()).game.visible['15-2']).toBe(true)
    expect(parseMission(proxy).pieces).toHaveLength(m1.pieces.length)
  })
  it('rejects garbage', () => {
    expect(() => parseMission({})).toThrow()
    expect(() => parseMission({ ...m1, pieces: [piece('__proto__', '1-1')] })).toThrow()
    expect(() => parseMission({ ...m1, searches: ['99-1'] })).toThrow()
  })
  it('converts an old editor map, ignoring leftovers of a changed cell', () => {
    const { mission: m } = convertLegacy({ rooms: {}, cells: { '2-2': { type: 'forniture', monster: 'orc', forniture: { type: 'chest' } } } })
    expect(m.pieces.map(p => p.type)).toEqual(['chest'])
  })
})

describe('five heroes', () => {
  it('all find their own square at the start of every quest', () => {
    const missions = Object.values(import.meta.glob('../missions/**/*.json', { eager: true, import: 'default' })).map(parseMission)
    const five = ['barbarian', 'dwarf', 'elf', 'wizard', 'thief'].map(c => newHero(c, c))
    for (const m of missions) {
      const { game } = newGame(m, five)
      const at = game.heroes.map(h => h.at)
      expect(at.every(Boolean), m.name).toBe(true)
      expect(new Set(at).size, m.name).toBe(5)
    }
  })
})

describe('other picture sets', () => {
  const names = (files: object) => Object.keys(files).map(f => f.replace(/^.*?public\/theme\/\w+\//, '').replace(/\.\w+$/, '')).sort()
  const classic = names(import.meta.glob('../../public/theme/heroquest/{img,heroes}/*.png', { query: '?url' }))
  it('have a picture for every one of the classic set', () => {
    expect(classic.length).toBeGreaterThan(100)
    expect(names(import.meta.glob('../../public/theme/morcarquest/{img,heroes}/*.svg', { query: '?url' }))).toEqual(classic)
    expect(names(import.meta.glob('../../public/theme/pixelatedquest/{img,heroes}/*.png', { query: '?url' }))).toEqual(classic)
  })
})

describe('starting square', () => {
  it('is where the quest ends when there are no stairs nor exit', () => {
    const m = mission({ start: '1-1', events: { 'end@1-1': [{ type: 'message', text: 'done' }] } })
    expect([wayOut(m), wayOut({ ...m, exit: '2-2' }), wayOut({ ...m, neighbours: {} })]).toEqual(['1-1', '2-2', undefined])
    const { game } = newGame(m, heroes())
    expect(finish(game).map(n => n.text)).toEqual(['done'])
  })
})

describe('stone doors and portcullises', () => {
  it('can stand across a corridor, where a wooden door cannot', () => {
    expect(problems(mission({ start: '1-1', doors: [makeDoor('1-3', '1-4', { stone: true }), makeDoor('1-5', '1-6', { portcullis: true })] }))).toEqual([])
    expect(problems(mission({ start: '1-1', doors: [makeDoor('1-3', '1-4')] }))).toEqual(['badDoor'])
  })
})

describe('the maze', () => {
  it('deals a different corner to each hero, and the bottom edge to a fifth', () => {
    const five = Array.from({ length: 5 }, () => newHero('elf', 'e'))
    for (const random of [() => 0, () => 0.99, Math.random]) {
      const at = newGame(parseMission(Q00), five, random).game.heroes.map(h => h.at)
      expect(at.slice(0, 4).sort()).toEqual(['1-1', '1-26', '19-1', '19-26'])
      expect(at[4]).toBe('19-10')
    }
  })
})
