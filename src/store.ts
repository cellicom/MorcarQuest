import { defineStore } from 'pinia'
import type { ArtSet } from './art.ts'
import { Notify } from 'quasar'
import { reactive, ref, watch } from 'vue'
import { newHero, placeHeroes, type Game, type Hero } from './game/engine.ts'
import { doorKey, emptyMission, type Difficulty, type Mission } from './game/mission.ts'
import { parseMission } from './game/parse.ts'
import { i18n } from './i18n.ts'
/** the quest books, in campaign order: each is a folder of missions */
export const BOOKS = ['base', 'kellar', 'witchlord', 'ogre', 'wizards', 'frozen', 'mirror', 'company', 'chaos', 'solo'] as const
const files = import.meta.glob('./missions/**/*.json', { eager: true, import: 'default' })
/** the quests shipped with the app, by book and then by file name */
export const BUILTIN: { book: typeof BOOKS[number], mission: Mission }[] = BOOKS.flatMap(book => Object.entries(files)
  .filter(([path]) => path.split('/')[2] === book)
  .map(([, data]) => ({ book, mission: parseMission(data) })))

function load<T> (key: string, fallback: T, check: (v: any) => T = v => v): T {
  try {
    const raw = localStorage.getItem(key)
    return raw === null ? fallback : check(JSON.parse(raw))
  } catch (e) {
    console.warn('ignored saved data', key, e)
    return fallback
  }
}

function persist (key: string, source: () => unknown) {
  watch(source, v => {
    try {
      localStorage.setItem(key, JSON.stringify(v))
    } catch {
      Notify.create({ color: 'negative', message: i18n.global.t('storageFull') })
    }
  }, { deep: true })
}

/** the quest books, then the user's own quests */
export const questList = (mine: Mission[]) => [
  ...BUILTIN.map(({ book, mission }) => ({ key: `b:${mission.name}`, group: book as string, mission, mine: false, saved: false })),
  ...mine.map(mission => ({ key: `m:${mission.name}`, group: 'mine', mission, mine: true, saved: false }))
]

export const useStore = defineStore('app', () => {
  const defaults = { bgm: true, se: true, tts: false, art: 'heroquest' as ArtSet, color: false, lang: i18n.global.locale.value as 'it' | 'en' }
  const settings = reactive(load<typeof defaults>('mq2_settings', defaults, v => ({ ...defaults, ...v })))
  const heroes = ref<Hero[]>(load('mq2_heroes', [newHero('barbarian', 'Aragorn'), newHero('dwarf', 'Ghimli'), newHero('elf', 'Legolas'), newHero('wizard', 'Gandalf'), newHero('thief', 'Bilbo')]))
  if (heroes.value.length === 4) heroes.value.push(newHero('thief', 'Bilbo')) // saved when four was the maximum
  const count = ref(load('mq2_count', 4))
  /** the difficulty last chosen for each quest, by name */
  const difficulty = ref<Record<string, Difficulty>>(load('mq2_difficulty', {}))
  const mine = ref<Mission[]>(load('mq2_missions', [], v => v.flatMap((m: unknown) => {
    // one unreadable quest must not take the others with it
    try { return [parseMission(m)] } catch (e) { console.warn('ignored saved quest', e); return [] }
  })))
  const draft = ref<Mission>(load('mq2_draft', emptyMission(), parseMission))
  const game = ref<Game | null>(load('mq2_game', null, v => {
    if (!v) return null
    const saved: Game = { ...v, mission: parseMission(v.mission) }
    saved.opened ??= Object.fromEntries(saved.mission.doors
      .filter(d => !d.secret && saved.visible[d.a] && saved.visible[d.b]).map(d => [doorKey(d), true]))
    placeHeroes(saved) // saves made before heroes were on the board
    return saved
  }))

  /** completed quests, by name */
  const done = ref<Record<string, true>>(load('mq2_done', {}))
  persist('mq2_done', () => done.value)

  persist('mq2_settings', () => settings)
  persist('mq2_heroes', () => heroes.value)
  /** free notes of the players: they outlive the quest */
  const notes = ref(load('mq2_notes', '', v => String(v ?? '')))

  persist('mq2_count', () => count.value)
  persist('mq2_notes', () => notes.value)
  persist('mq2_difficulty', () => difficulty.value)
  persist('mq2_missions', () => mine.value)
  persist('mq2_draft', () => draft.value)
  persist('mq2_game', () => game.value)
  watch(() => settings.lang, l => { i18n.global.locale.value = document.documentElement.lang = l }, { immediate: true })

  return { settings, heroes, count, difficulty, notes, mine, draft, game, done }
})
