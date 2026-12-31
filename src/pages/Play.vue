<template>
  <q-page v-if="game" class="screen play">
    <div class="fit">
        <BoardGrid :mission="game.mission" :pieces="pieces" :doors="doors" :door-clickable="d => !!game!.mission.teleports || doorClosed(game!, d)"
                   :is-open="d => !doorClosed(game!, d)" @door="tryDoor"
                   @down="grab" @move="over = $event.cell" @up="drop" @leave="over = null">
          <template #under>
            <div v-for="id in hidden" :key="id" class="layer fog" :style="box(id)" />
          </template>
          <q-btn v-for="a in arrowButtons" :key="a.id + a.dir" class="layer board-btn arrow" dense flat color="green-13"
                 :icon="ARROWS[a.dir]" :aria-label="a.dir"
                 :style="box(a.to)" @click="lookDown(a.id, a.dir)" />
          <!-- a badge on the corner: the hero standing on the square can still be dragged -->
          <q-btn v-for="id in gates" :key="id" class="layer board-btn gate" round dense color="green-9" :icon="mdiDoorOpen"
                 :aria-label="t('travel')" :title="t('travel')" :style="box(id)" @pointerdown.stop @pointerup="holdTap" @click="cross(id)" />
          <button v-if="goal?.board" class="layer stairs" :aria-label="t('finishAsk')"
                  :style="box(goal.at, goal.size, goal.size)" @click="tryFinish" @pointerdown.stop @pointerup="holdTap">
            <q-icon v-if="game.mission.exit" :name="mdiExitRun" size="100%" color="green-10" />
          </button>
          <div v-for="h in tokens" :key="h.i" class="layer hero" :class="{ active: game.turn === h.i, picked: isPicked(h.i), lifted: ghost && isPicked(h.i) }" :style="box(h.hero.at!)">
            <img v-bind="pic(h.hero.avatar)" :alt="h.hero.name" :title="h.hero.name" draggable="false">
          </div>
          <div v-if="ghost" class="layer drag-ghost" :style="box(over!)"><img v-bind="ghost" alt="" draggable="false"></div>
          <div v-if="pickedCreature" class="layer target" :style="box(pickedCreature.piece.at)" />
        </BoardGrid>
    </div>

    <aside class="scroll panel">
      <div class="column no-wrap q-gutter-y-sm">
        <q-list bordered separator dense>
          <q-item v-for="(hero, i) in game.heroes" :key="i" :active="game.turn === i" active-class="hero-active" :class="{ fallen: !hero.alive }">
            <q-item-section avatar><q-avatar size="40px"><img v-bind="pic(hero.avatar)" alt=""></q-avatar></q-item-section>
            <q-item-section>
              <q-item-label :class="{ 'text-strike': !hero.alive }">
                <q-icon :name="CLASS_ICONS[hero.cls]" :aria-label="t(`classes.${hero.cls}`)" /> {{ hero.name }}
              </q-item-label>
              <q-badge v-if="!hero.alive" color="negative" class="self-start"><q-icon :name="mdiSkull" class="q-mr-xs" />{{ t('fallen') }}</q-badge>
              <q-item-label v-else caption><StatLine :stats="CLASSES[hero.cls]" /></q-item-label>
            </q-item-section>
            <q-item-section side>
              <Tip round unelevated :flat="false" :dense="false" :color="hero.alive ? 'negative' : 'positive'" text-color="white"
                   :icon="hero.alive ? mdiSkull : mdiHeartPlus" :label="t(hero.alive ? 'dead' : 'revive')" @click="toggleDead(hero)" />
            </q-item-section>
          </q-item>
          <q-item :active="game.turn === -1" active-class="bg-red-2 text-black">
            <q-item-section avatar><q-avatar size="40px"><img v-bind="pic('heroes/YeOldeInn.Morcar_EU.png')" alt=""></q-avatar></q-item-section>
            <q-item-section>{{ t('morcar') }}</q-item-section>
          </q-item>
        </q-list>

        <q-btn color="secondary" size="lg" class="text-bold" :icon="mdiSkipNext" :label="t('nextTurn')" @click="advance" />
        <div class="actions">
          <q-btn color="accent" stack no-caps :icon="mdiTreasureChest" :label="t('searchTreasure')" :disable="!game.heroes[game.turn]?.canSearch" @click="trySearch" />
          <q-btn color="accent" stack no-caps :icon="TRAP_ICON" :label="t('searchTraps')" :disable="!game.heroes[game.turn]?.canSearch" @click="tryTraps" />
          <q-btn color="accent" stack no-caps :icon="mdiDoorSliding" :label="t('searchDoors')" :disable="!game.heroes[game.turn]?.canSearch" @click="trySecretDoors" />
          <q-btn color="secondary" stack no-caps :icon="mdiNotebookEdit" :label="t('notes')" @click="notesOpen = true" />
          <q-btn color="primary" stack no-caps :icon="mdiStairs" :label="t('finishQuest')" :disable="!goal" @click="tryFinish" />
        </div>
      </div>

      <div class="column no-wrap q-gutter-y-sm">
        <div class="pair">
          <q-card flat bordered class="q-pa-xs">
            <div v-for="kind in (['move', 'combat'] as const)" :key="kind" class="q-mb-xs">
              <q-separator v-if="kind === 'combat'" class="q-my-sm" />
              <!-- spread over the whole width; the result goes on the line below -->
              <div class="counter row items-center justify-between no-wrap">
                <q-icon :name="kind === 'move' ? mdiShoePrint : mdiSwordCross" size="22px">
                  <q-tooltip>{{ t(`${kind}Dice`) }}</q-tooltip>
                </q-icon>
                <div class="stepper row items-center no-wrap">
                  <Tip round size="sm" :icon="mdiMinus" :label="`- ${t(`${kind}Dice`)}`" :disable="nDice[kind] <= 1" @click="nDice[kind]--" />
                  <b class="count">{{ nDice[kind] }}</b>
                  <Tip round size="sm" :icon="mdiPlus" :label="`+ ${t(`${kind}Dice`)}`" :disable="nDice[kind] >= 10" @click="nDice[kind]++" />
                </div>
                <!-- throw for the hero whose turn it is, or for the monsters -->
                <q-btn class="throw" color="accent" :disable="game.turn < 0" :aria-label="`${t('roll')}: ${t(`${kind}Dice`)}`" @click="roll(kind)">
                  <img v-bind="pic(game.heroes[game.turn]?.avatar ?? game.heroes[0].avatar)" alt="" class="die-face">
                  <q-icon :name="DICE[4]" size="18px" />
                  <q-tooltip>{{ t('roll') }}</q-tooltip>
                </q-btn>
                <q-btn class="throw" color="secondary" :aria-label="`${t('rollMorcar')}: ${t(`${kind}Dice`)}`" @click="roll(kind, true)">
                  <img v-bind="pic('heroes/YeOldeInn.Morcar_EU.png')" alt="" class="die-face">
                  <q-icon :name="DICE[4]" size="18px" />
                  <q-tooltip>{{ t('rollMorcar') }}</q-tooltip>
                </q-btn>
                <Tip size="sm" :icon="mdiBroom" color="negative" :flat="false" :label="`${t('clearDice')}: ${t(`${kind}Dice`)}`" :disable="!results[kind].length" @click="results[kind] = []" />
              </div>
              <div class="dice row items-center">
                <template v-if="kind === 'move'">
                  <q-icon v-for="(n, i) in results.move" :key="i" :name="DICE[n - 1]" size="30px" :aria-label="String(n)" />
                  <span v-if="results.move.length" class="text-h6 q-ml-xs">= {{ results.move.reduce((a, b) => a + b, 0) }}</span>
                </template>
                <template v-else>
                  <q-icon v-for="(n, i) in results.combat" :key="i" :name="COMBAT_DIE(n).icon" size="30px" :aria-label="t(COMBAT_DIE(n).name)" />
                </template>
              </div>
            </div>
          </q-card>

          <q-card flat bordered class="column no-wrap q-pa-xs">
            <div class="row items-center no-wrap">
              <q-icon :name="mdiHistory" size="24px" class="q-mr-xs" />
              <div class="col ellipsis">{{ t('log') }}</div>
              <Tip :icon="mdiArrowExpand" :label="t('fullLog')" @click="logOpen = true" />
            </div>
            <div v-for="(l, i) in game.log.slice(0, 5)" :key="game.log.length - i" class="row items-center no-wrap q-gutter-x-xs log-row">
              <q-icon v-if="!l.parts" :name="NOTICE_ICONS[l.kind]" />
              <div class="col ellipsis text-caption"><LogLine :game="game" :entry="l" /></div>
            </div>
          </q-card>
        </div>

        <q-card flat bordered>
          <div class="row items-center q-px-sm">
            <Tip :icon="mdiPlusCircle" :label="t('addMonster')">
              <q-menu>
                <q-list dense>
                  <q-item v-for="m in allMonsters" :key="m.type" v-close-popup clickable @click="picked = { add: m.type }">
                    <q-item-section avatar><img v-bind="pic(`img/${m.def.img}`, kindOf(m.def))" alt="" width="28"></q-item-section>
                    <q-item-section>{{ m.def[store.settings.lang] }}</q-item-section>
                  </q-item>
                </q-list>
              </q-menu>
            </Tip>
            <template v-if="adding">
              <div class="col text-caption">{{ t('tapSquare', { name: adding }) }}</div>
              <Tip :icon="mdiClose" :label="t('cancel')" @click="picked = null" />
            </template>
            <q-space />
            <Tip :icon="mdiHelpCircleOutline" :label="t('monsterStats')" @click="openStats" />
          </div>
          <q-list dense separator>
            <q-item v-for="m in monsters" :key="m.type" :clickable="canAttack(m.type)" @click="canAttack(m.type) && attack(m.type)">
              <q-item-section avatar><img v-bind="pic(`img/${m.def.img}`, kindOf(m.def))" alt="" width="32"></q-item-section>
              <q-item-section>
                <q-item-label>{{ m.def[store.settings.lang] }}
                  <q-icon v-if="m.type === game.mission.wandering" :name="mdiPaw" :aria-label="t('wandering')"><q-tooltip>{{ t('wandering') }}</q-tooltip></q-icon>
                </q-item-label>
                <q-item-label caption><StatLine :stats="m.def.stats!" /></q-item-label>
              </q-item-section>
              <q-item-section v-if="canAttack(m.type)" side><q-icon :name="mdiSwordCross" color="negative" /></q-item-section>
              <q-item-section v-if="m.type === game.mission.wandering" side>
                <q-btn color="accent" :icon="mdiPaw" :aria-label="t('wanderingCall')" :disable="game.turn < 0" @click.stop="callWandering">
                  <q-tooltip>{{ t('wanderingCall') }}</q-tooltip>
                </q-btn>
              </q-item-section>
            </q-item>
          </q-list>
        </q-card>

        <q-card v-for="c in characters" :key="c.piece.id" flat bordered>
          <q-card-section class="row items-center no-wrap q-gutter-sm q-pa-sm">
            <img v-bind="pic(`img/${c.def.img}`, kindOf(c.def))" alt="" width="40">
            <div class="col">
              <div class="row items-center no-wrap">
                <div class="col"><q-icon v-if="c.def.boss" :name="mdiCrown" color="amber-9" /> {{ c.def[store.settings.lang] }}</div>
                <Tip v-if="pickedCreature?.piece.id === c.piece.id" color="negative" :icon="mdiDelete" :label="t('kill', { name: pickedCreature.name })" @click="kill" />
              </div>
              <StatLine class="text-caption" :stats="{ atk: c.def.stats!.atk, def: c.def.stats!.def, move: c.def.stats!.move }" />
              <div class="row q-gutter-x-md">
                <div v-for="p in (['hp', 'mp'] as const)" :key="p" class="row items-center no-wrap">
                  <Tip :icon="mdiMinus" :label="`- ${t(p)}`" @click="points(c.piece.id, p, -1)" />
                  <q-icon :name="STAT_ICONS[p]" :color="STAT_COLORS[p]" :aria-label="t(p)" />
                  <b class="q-ml-xs">{{ game.points[c.piece.id]?.[p] ?? c.def.stats![p] }}</b>
                  <Tip :icon="mdiPlus" :label="`+ ${t(p)}`" @click="points(c.piece.id, p, 1)" />
                </div>
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>
    </aside>

    <q-dialog v-model="statsOpen">
      <q-card class="column no-wrap full-log">
        <q-card-section class="modal-head row items-center no-wrap q-py-sm">
          <div class="text-h6">{{ t('monsterStats') }}</div>
          <q-space />
          <Tip v-close-popup :icon="mdiClose" :label="t('close')" />
        </q-card-section>
        <q-btn-toggle v-model="statsLevel" spread no-caps unelevated toggle-color="accent" :aria-label="t('difficulty')"
                      :options="DIFFICULTIES.map(value => ({ value, label: t(`level.${value}`), icon: LEVEL_ICONS[value] }))" />
        <q-separator />
        <q-list separator class="scroll">
          <q-item v-for="m in classic" :key="m.it">
            <q-item-section avatar><img v-bind="pic(`img/${m.img}`, m.kind)" alt="" width="40"></q-item-section>
            <q-item-section>{{ m[store.settings.lang] }}</q-item-section>
            <q-item-section side class="text-black"><StatLine :stats="m.stats!" /></q-item-section>
          </q-item>
        </q-list>
      </q-card>
    </q-dialog>

    <q-dialog v-model="notesOpen">
      <q-card class="column no-wrap full-log">
        <q-card-section class="modal-head row items-center no-wrap q-py-sm">
          <div class="text-h6">{{ t('notes') }}</div>
          <q-space />
          <Tip v-close-popup :icon="mdiClose" :label="t('close')" />
        </q-card-section>
        <q-card-section class="scroll">
          <q-input v-model="store.notes" outlined autofocus type="textarea" rows="12" :aria-label="t('notes')" />
        </q-card-section>
      </q-card>
    </q-dialog>

    <q-dialog v-model="logOpen">
      <q-card class="column no-wrap full-log">
        <q-card-section class="modal-head row items-center no-wrap q-py-sm">
          <div class="text-h6">{{ t('log') }}</div>
          <q-space />
          <Tip v-close-popup :icon="mdiClose" :label="t('close')" />
        </q-card-section>
        <q-separator />
        <q-list separator class="scroll">
          <q-item v-for="(l, i) in game.log" :key="game.log.length - i">
            <q-item-section avatar><q-icon :name="NOTICE_ICONS[l.kind]" :aria-label="t(`notice.${l.kind}`)" /></q-item-section>
            <q-item-section>
              <q-item-label caption>{{ new Date(l.time).toLocaleString(store.settings.lang) }}<template v-if="!l.parts"> · {{ t(`notice.${l.kind}`) }}</template></q-item-label>
              <q-item-label class="full-text"><LogLine :game="game" :entry="l" /></q-item-label>
              <!-- the detail also spells out what the pictures say, popup texts included -->
              <q-item-label v-if="l.parts" class="full-text text-grey-8">{{ local(game.mission, l.text) }}</q-item-label>
            </q-item-section>
          </q-item>
        </q-list>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
import { kindOf, pic } from '../art.ts'
import {
  mdiArrowExpand, mdiBroom, mdiClose, mdiCrown, mdiDelete, mdiDoorSliding, mdiPlusCircle, mdiHeartPlus, mdiHelpCircleOutline, mdiPaw, mdiHistory, mdiMenuDown, mdiMenuLeft, mdiMenuRight, mdiMenuUp,
  mdiMinus, mdiNotebookEdit, mdiPlus, mdiShoePrint, mdiSkipNext, mdiSkull, mdiStairs, mdiSwordCross, mdiTreasureChest, mdiDoorOpen, mdiExitRun
} from '@quasar/extras/mdi-v7'
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { playMusic, sound } from '../audio.ts'
import BoardGrid, { type Point } from '../components/BoardGrid.vue'
import LogLine from '../components/LogLine.vue'
import StatLine from '../components/StatLine.vue'
import Tip from '../components/Tip.vue'
import { CATALOG, CLASSES } from '../game/catalog.ts'
import {
  addMonster, addPoints, arrows, canOpen, creatureAt, DIRS, doorClosed, doorVisible, finish, isVisible, moveCreature, moveHero, nextTurn, openDoor, pieceVisible, removeCreature, revealCorridor, searchSecretDoors, searchTraps, searchTreasure, teleport, travel, wanderingMonster,
  type Dir, type Hero, type LogPart, type Notice, type NoticeKind
} from '../game/engine.ts'
import { cell, COLS, defOf, DIFFICULTIES, doorKey, emptyMission, linksAt, rc, roomOf, ROWS, wayOut, type Cell, type Difficulty, type Door } from '../game/mission.ts'
import { CLASS_ICONS, COMBAT_DIE, DICE, LEVEL_ICONS, NOTICE_ICONS, STAT_COLORS, STAT_ICONS, TRAP_ICON } from '../icons.ts'
import { BUILTIN, useStore } from '../store.ts'
import { alert, box, confirm, local } from '../ui.ts'

const { t } = useI18n()
const store = useStore()
const router = useRouter()
const game = computed(() => store.game)

onMounted(() => { if (!store.game) router.replace('/') })

const allCells = Array.from({ length: ROWS * COLS }, (_, i) => cell(Math.floor(i / COLS) + 1, i % COLS + 1))
const hidden = computed(() => allCells.filter(id => !game.value!.visible[id]))
const pieces = computed(() => game.value!.mission.pieces.filter(p => pieceVisible(game.value!, p)))
const doors = computed(() => game.value!.mission.doors.filter(d => doorVisible(game.value!, d)))
/** where the quest is completed, once revealed: its way out, the stairs, or the starting square */
const goal = computed(() => {
  const m = game.value!.mission
  const at = wayOut(m)
  if (!at) return null
  const stairs = m.pieces.find(p => p.type === 'stairs')
  if (!m.exit && stairs) return pieceVisible(game.value!, stairs) ? { at, size: 2, board: true } : null
  // no button over the starting square: it would keep the heroes standing there from being dragged
  return isVisible(game.value!, at) ? { at, size: 1, board: !!m.exit } : null
})
const gates = computed(() => (game.value!.mission.entries ?? []).filter(id => isVisible(game.value!, id)))
const arrowButtons = computed(() => allCells.flatMap(id => arrows(game.value!, id).map(dir => {
  const [r, c] = rc(id)
  return { id, dir, to: cell(r + DIRS[dir][0], c + DIRS[dir][1]) }
})))

// declared before `characters`: the boss watcher below reads them while setting up
type Mover = { hero: number } | { piece: string } | { add: string }
const picked = ref<Mover | null>(null)
const pickedCreature = computed(() => {
  const m = picked.value
  if (!m || !('piece' in m) || game.value!.dead[m.piece]) return null
  const piece = game.value!.mission.pieces.find(p => p.id === m.piece)
  return piece ? { piece, name: defOf(game.value!.mission, piece.type)![store.settings.lang] } : null
})

/** bosses, characters, wounded monsters and the selected one */
const characters = computed(() => game.value!.mission.pieces
  .filter(p => (game.value!.points[p.id] || p.id === pickedCreature.value?.piece.id) && !game.value!.dead[p.id])
  .map(piece => ({ piece, def: defOf(game.value!.mission, piece.type)! })))

/** monsters in sight, plus the wandering one */
const monsters = computed(() => {
  const types = new Set([game.value!.mission.wandering, ...pieces.value.map(p => p.type)])
  return [...types].map(type => ({ type, def: defOf(game.value!.mission, type)! })).filter(m => m.def?.kind === 'monster')
})

const bossOnBoard = computed(() => !!store.game && characters.value.some(c => c.def.boss))
watch([bossOnBoard, () => store.settings.bgm, () => store.settings.art], () => { if (store.game) playMusic(bossOnBoard.value ? 'boss' : 'ambience') }, { immediate: true })

/** on Morcar's turn, only a monster in sight can strike */
const canAttack = (type: string) => game.value!.turn === -1 && pieces.value.some(p => p.type === type)

const ARROWS = { up: mdiMenuUp, down: mdiMenuDown, left: mdiMenuLeft, right: mdiMenuRight }
const logOpen = ref(false)
const statsOpen = ref(false)
const statsLevel = ref<Difficulty>('classic')
/** the monsters of the base game at the chosen difficulty: a quest may redefine them */
const classic = computed(() => Object.keys(CATALOG).filter(type => CATALOG[type].kind === 'monster')
  .map(type => defOf({ ...emptyMission(), difficulty: statsLevel.value }, type)!))
/** opens on the difficulty of the quest being played */
function openStats () {
  statsLevel.value = game.value!.mission.difficulty ?? 'classic'
  statsOpen.value = true
}
const notesOpen = ref(false)

function run (notices: Notice[]) {
  return Promise.all(notices.map(n => alert(n.room ? `${t('notice.room')} (${n.room})` : t(`notice.${n.kind}`), local(game.value!.mission, n.text))))
}
const log = (kind: NoticeKind, text: string, parts?: LogPart[]) => game.value!.log.unshift({ kind, text, parts, time: Date.now() })
/* the log keeps every move and every message */
function tell (title: string, text: string, parts: LogPart[], kind: NoticeKind = 'message') {
  log(kind, `${title}: ${text}`, parts)
  return alert(title, text)
}
async function ask (question: string, about: string) {
  const yes = await confirm(question)
  log('message', `${question} ${t(yes ? 'yes' : 'no')}`, [icon(about), icon('ask'), icon(yes ? 'yes' : 'no')])
  return yes
}
const who = () => game.value!.heroes[game.value!.turn]?.name ?? t('morcar')
const icon = (name: string) => ({ icon: name })
const active = () => ({ hero: game.value!.turn })
const nameOf = (type: string) => defOf(game.value!.mission, type)![store.settings.lang]

/** the heroes leave through a door on the edge of the board; a corner asks which way */
async function cross (id: Cell) {
  for (const link of linksAt(game.value!.mission, id)) {
    const next = [...store.mine, ...BUILTIN.map(b => b.mission)].find(m => m.name === link.map)
    if (!next || !await ask(t('travelAsk', { name: local(next, next.name) }), 'door')) continue
    sound('suono_porta')
    picked.value = null
    return run(travel(game.value!, next, link.at))
  }
}

function lookDown (at: Cell, dir: Dir) {
  log('move', t('logged.reveal', { name: who(), at }), [active(), icon('eye'), at])
  run(revealCorridor(game.value!, at, [dir]))
}

async function tryDoor (d: Door) {
  const g = game.value!
  if (!doorClosed(g, d) && !g.mission.teleports) return
  if (d.fake) return tell(t('doorTitle'), t('fakeDoor'), [icon('door'), icon('ban')])
  if (!canOpen(g, d)) return tell(t('doorTitle'), t('moveNext'), [icon('move'), icon('to'), icon('door')])
  if ((d.locked || d.stone) && !g.unlocked[doorKey(d)] && !await ask(t(d.stone ? 'stoneDoor' : 'lockedDoor'), 'lock')) return
  sound('suono_porta')
  log('move', t('logged.door', { name: who(), at: `${d.a} / ${d.b}` }), [active(), icon('door'), `${d.a} / ${d.b}`])
  if (g.mission.teleports) return magicDoor()
  run(openDoor(g, d))
}

/** some quests send whoever goes through a door somewhere else */
async function magicDoor () {
  const hero = game.value!.heroes[game.value!.turn]
  const jump = teleport(game.value!, hero)
  if (!jump) return
  const text = t(jump.occupied ? 'teleportedOnto' : 'teleported', { hero: hero.name, roll: jump.roll })
  log('room', text, [active(), icon('teleport'), icon('random'), String(jump.roll), ...(jump.occupied ? [icon('ban')] : [])])
  await alert(t('doorTitle'), text)
  await run(jump.notices)
}

/** in a corridor the hero looks every way before searching */
async function lookAround () {
  const at = game.value!.heroes[game.value!.turn]?.at
  if (at && !roomOf(at)) await run(revealCorridor(game.value!, at))
}

async function trySearch () {
  if (await ask(t('anyMonster'), 'ghost')) return tell(t('notice.find'), t('cannotSearch'), [icon('ghost'), icon('ban'), icon('chest')])
  log('move', t('logged.search', { name: who(), action: t('searchTreasure') }), [active(), icon('search'), icon('chest')])
  await lookAround()
  const hero = game.value!.heroes[game.value!.turn]
  const notices = searchTreasure(game.value!)
  if (!notices.length) return tell(t('notice.find'), t(roomOf(hero.at!) ? 'noTreasure' : 'nothingHere'), [icon('chest'), icon('no'), ...(roomOf(hero.at!) ? [icon('to'), icon('card')] : [])])
  await run(notices)
}

async function tryTraps () {
  if (await ask(t('anyMonster'), 'ghost')) return tell(t('trapsTitle'), t('cannotSearch'), [icon('ghost'), icon('ban'), icon('trap')])
  log('move', t('logged.search', { name: who(), action: t('searchTraps') }), [active(), icon('search'), icon('trap')])
  await lookAround()
  const { found, notices } = searchTraps(game.value!)
  if (found || !notices.length) await tell(t('trapsTitle'), found ? t('trapsFound', { n: found }) : t('noTraps'), [icon('trap'), found ? String(found) : icon('no')])
  await run(notices)
}

async function trySecretDoors () {
  if (await ask(t('anyMonster'), 'ghost')) return tell(t('doorsTitle'), t('cannotSearch'), [icon('ghost'), icon('ban'), icon('secret')])
  log('move', t('logged.search', { name: who(), action: t('searchDoors') }), [active(), icon('search'), icon('secret')])
  await lookAround()
  const n = searchSecretDoors(game.value!)
  tell(t('doorsTitle'), n ? t('doorsFound', { n }) : t('noDoors'), [icon('secret'), n ? String(n) : icon('no')])
}

function callWandering () {
  if (!game.value!.mission.wandering) return tell(t('wanderingCall'), t('noWanderingHere'), [icon('wandering'), icon('no')])
  const call = wanderingMonster(game.value!)
  if (!call) return tell(t('wanderingCall'), t('noRoom'), [icon('wandering'), icon('ban')])
  const who = { monster: defOf(game.value!.mission, call.piece.type)![store.settings.lang], hero: call.hero.name }
  // only a monster that reached the hero can strike
  const skulls = call.attack.filter(n => COMBAT_DIE(n).name === 'skull').length
  const text = call.adjacent
    ? `${t('appears', who)}\n${t('attackRoll', { skulls, dice: call.attack.length, hero: who.hero })}`
    : t('appearsNear', who)
  tell(t('wanderingCall'), text, [{ type: call.piece.type }, icon('wandering'), active(),
    ...(call.adjacent ? [icon('skull'), `${skulls}/${call.attack.length}`] : [])], 'attack')
}

/* heroes and monsters: drag, or tap and then tap the destination */
let grabbed: Cell | null = null
/* buttons on the board swallow a tap, but let a dragged token be dropped on them */
const dragging = ref(false)
/** the square under the pointer */
const over = ref<Cell | null>(null)
const holdTap = (e: PointerEvent) => { if (!dragging.value) e.stopPropagation() }
const release = () => { dragging.value = false }
/** picture of the token being dragged, once it has left its square */
const ghost = computed(() => {
  const m = picked.value
  if (!dragging.value || !m || !over.value || over.value === grabbed) return null
  if ('hero' in m) return pic(game.value!.heroes[m.hero].avatar)
  if (!('piece' in m) || !pickedCreature.value) return null
  const def = defOf(game.value!.mission, pickedCreature.value.piece.type)!
  return pic(`img/${def.img}`, kindOf(def))
})
onMounted(() => window.addEventListener('pointerup', release))
onUnmounted(() => window.removeEventListener('pointerup', release))
const tokens = computed(() => game.value!.heroes.map((hero, i) => ({ hero, i })).filter(h => h.hero.alive && h.hero.at))
const occupant = (id: Cell) => tokens.value.find(h => h.hero.at === id)
const isPicked = (i: number) => !!picked.value && 'hero' in picked.value && picked.value.hero === i

const allMonsters = computed(() => Object.keys({ ...CATALOG, ...game.value!.mission.custom })
  .map(type => ({ type, def: defOf(game.value!.mission, type)! })).filter(m => m.def.kind === 'monster'))
const adding = computed(() => picked.value && 'add' in picked.value ? defOf(game.value!.mission, picked.value.add)![store.settings.lang] : '')

function grab (pt: Point) {
  grabbed = null
  if (picked.value && 'add' in picked.value) {
    const piece = addMonster(game.value!, picked.value.add, pt.cell)
    if (piece) {
      log('move', t('logged.add', { name: nameOf(piece.type), at: pt.cell }), [{ type: piece.type }, icon('add'), pt.cell])
      picked.value = null
    }
    grabbed = pt.cell
    return
  }
  const here = occupant(pt.cell)
  const creature = creatureAt(game.value!, pt.cell)
  if (here) picked.value = { hero: here.i }
  else if (creature) picked.value = { piece: creature.id }
  else return
  grabbed = pt.cell
  over.value = pt.cell
  dragging.value = true
}
function drop (pt: Point) {
  const m = picked.value
  if (!m || pt.cell === grabbed) return
  if ('add' in m) return
  const moved = (name: string, from: Cell, token: LogPart) => log('move', t('logged.move', { name, from, to: pt.cell }), [token, icon('move'), from, icon('to'), pt.cell])
  if ('hero' in m) {
    const hero = game.value!.heroes[m.hero]
    const from = hero.at!
    const notices = moveHero(game.value!, hero, pt.cell)
    if (notices) { moved(hero.name, from, { hero: m.hero }); run(notices) }
  } else {
    const piece = game.value!.mission.pieces.find(p => p.id === m.piece)!
    const from = piece.at
    if (moveCreature(game.value!, m.piece, pt.cell)) moved(nameOf(piece.type), from, { type: piece.type })
  }
  picked.value = null
}

async function kill () {
  const target = pickedCreature.value
  if (!target || !await ask(`${t('kill', { name: target.name })}?`, 'skull')) return
  sound('morte_boss_mostro')
  log('move', t('logged.remove', { name: target.name }), [{ type: target.piece.type }, icon('skull')])
  run(removeCreature(game.value!, target.piece.id))
  picked.value = null
}

async function tryFinish () {
  if (!await ask(t('finishAsk'), 'stairs')) return
  await run(finish(game.value!))
  // the linked maps walked through are done too
  for (const name of [game.value!.mission.name, ...Object.keys(game.value!.maps ?? {})]) store.done[name] = true
  await router.push('/') // leave first: this page still reads the game
  store.game = null
}

function points (id: string, stat: 'hp' | 'mp', delta: number) {
  const { type } = game.value!.mission.pieces.find(p => p.id === id)!
  const name = nameOf(type)
  const notices = addPoints(game.value!, id, stat, delta)
  log('message', t('logged.points', { name, stat: t(stat), value: game.value!.points[id][stat] }), [{ type }, icon(stat), String(game.value!.points[id][stat])])
  if (game.value!.dead[id]) {
    log('move', t('logged.remove', { name }), [{ type }, icon('skull')])
    sound('morte_boss_mostro')
  }
  run(notices)
}

function toggleDead (hero: Hero) {
  hero.alive = !hero.alive
  log('message', t(hero.alive ? 'logged.revive' : 'logged.dead', { name: hero.name }), [{ hero: game.value!.heroes.indexOf(hero) }, icon(hero.alive ? 'revive' : 'skull')])
  if (hero.alive) return
  sound('morte_eroe')
  if (game.value!.heroes[game.value!.turn] === hero) advance() // the dead take no turn
}

function advance () {
  nextTurn(game.value!)
  const g = game.value!
  log('turn', t('turnOf', { name: g.turn < 0 ? t('morcar') : g.heroes[g.turn].name }), [active(), icon('next')])
}

function attack (type: string) {
  tell(t('notice.attack'), t('attacks', { name: nameOf(type) }), [{ type }, icon('combat'), icon('random')], 'attack')
}

const nDice = reactive({ move: 2, combat: 2 })
const results = reactive<{ move: number[], combat: number[] }>({ move: [], combat: [] })
/** forMorcar: the dice are thrown for the monsters, whoever's turn it is */
function roll (kind: 'move' | 'combat', forMorcar = false) {
  results[kind] = Array.from({ length: nDice[kind] }, () => Math.floor(Math.random() * 6) + 1)
  const faces = kind === 'move'
    ? `${results.move.join(' + ')} = ${results.move.reduce((a, b) => a + b, 0)}`
    : results.combat.map(n => t(COMBAT_DIE(n).name)).join(', ')
  log('dice', `${forMorcar ? t('morcar') : who()}, ${t(`${kind}Dice`)}: ${faces}`, [forMorcar ? { hero: -1 } : active(), icon(kind), ...(kind === 'move'
    ? [...results.move.map(n => icon(`d${n}`)), `= ${results.move.reduce((a, b) => a + b, 0)}`]
    : results.combat.map(n => icon(COMBAT_DIE(n).name)))])
  sound('dice_roll')
}
</script>

<style scoped>
.play { grid-template-columns: minmax(0, calc((100dvh - var(--header) - 16px) * var(--board))) minmax(300px, 1fr); grid-template-rows: minmax(0, 1fr); }
.panel { display: grid; gap: 8px; grid-template-columns: minmax(0, 1fr); align-content: start; }
.dice { min-height: 32px; }
/* a fallen hero: greyed out and striped, only the button to bring them back stays bright */
.fallen { background: repeating-linear-gradient(135deg, #bdbdbd 0 8px, #d6d6d6 8px 16px) !important; }
.fallen .q-avatar { filter: grayscale(1); opacity: .45; }
.fallen .q-item__label { color: #555; }
.log-row { padding: 3px 0; border-top: 1px solid rgba(0, 0, 0, .15); }
.pair { display: grid; gap: 8px; grid-template-columns: minmax(0, 3fr) minmax(0, 2fr); }
.full-log { width: 700px; max-width: 95vw; max-height: 85vh; }
.full-text { white-space: pre-line; }
.counter .q-btn.throw { flex: 1; max-width: 90px; height: 36px; margin: 0 2px; padding: 0 4px; }
.counter .q-btn.throw :deep(.q-btn__content) { flex-wrap: nowrap; }
.die-face { width: 24px; height: 24px; object-fit: contain; border-radius: 50%; background: white; }
.count { min-width: 1.2em; text-align: center; font-size: 22px; line-height: 1; }
.counter { margin-bottom: 2px; }
.counter .q-btn { min-height: 0; min-width: 0; padding: 0; width: 24px; height: 32px; }
.stepper .count { min-width: 1em; }
.stepper .q-btn { width: 20px !important; }
.actions { display: grid; gap: 4px; grid-template-columns: repeat(5, minmax(0, 1fr)); }
.actions .q-btn { font-size: 14px; line-height: 1.1; padding: 6px 2px; }
/* big screens: larger controls instead of empty space */
@media (min-width: 1700px) and (min-height: 950px) { .panel > div { zoom: 1.25; } }
.board-btn { position: absolute; z-index: 5; min-height: 0; padding: 0; }
.arrow { font-size: 16px; }
.gate { transform: translate(35%, -35%) scale(.7); font-size: 12px; }
.target { position: absolute; z-index: 6; pointer-events: none; border-radius: 50%; box-shadow: 0 0 6px 3px #00e676; }
.hero { position: absolute; cursor: grab; }
.hero.lifted { opacity: .35; }
.drag-ghost { position: absolute; z-index: 9; pointer-events: none; opacity: .7; transform: scale(1.25); }
.drag-ghost img { width: 100%; height: 100%; object-fit: contain; border-radius: 50%; background: white; box-shadow: 0 0 8px 3px gold; }
.hero img { width: 100%; height: 100%; box-sizing: border-box; border-radius: 50%; object-fit: cover; background: white; border: 2px solid #3e2723; }
.hero.active img { border-color: gold; box-shadow: 0 0 6px 2px gold; }
.hero.picked img { border-color: #00e676; box-shadow: 0 0 6px 2px #00e676; }
.stairs { position: absolute; z-index: 4; background: none; border: 0; cursor: pointer; }
.counter .q-btn:last-child { width: 36px; height: 36px; border-radius: 4px; }
</style>
