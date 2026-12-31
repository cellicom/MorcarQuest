<template>
  <q-page class="screen editor">
    <!-- board -->
    <div class="fit">
        <BoardGrid :mission="draft" :pieces="draft.pieces" :doors="draft.doors" v-bind="preview" @down="down" @move="hover = $event" @up="up" @leave="hover = null">
          <div v-for="id in draft.searches" :key="id" class="layer mark" :style="box(id)"><q-icon :name="mdiMagnify" /></div>
          <div v-if="draft.start" class="layer start-mark" :style="box(draft.start)"><q-icon :name="mdiFlag" :aria-label="t('ed.start')" /></div>
          <div v-for="(_, key) in draft.events" :key="key" class="layer event-dot" :style="box(String(key).split('@')[1])" />
          <div v-if="selectedCell" class="layer sel" :style="box(selectedCell)" />
          <div v-if="selectedPiece" class="layer sel" :style="pieceBox(selectedPiece)" />
          <div v-if="ghost" class="layer ghost" :class="{ bad: !ghost.ok }" :style="ghost.style" />
        </BoardGrid>
    </div>

    <!-- everything else on the right: tools, pieces, properties of the selection -->
    <aside class="scroll column no-wrap q-gutter-y-sm">
      <!-- files -->
      <div class="bar row items-center">
        <Tip :icon="mdiFilePlus" :label="t('ed.new')" @click="open({ ...emptyMission(), lang })" />
        <Tip :icon="mdiFolderOpen" :label="t('ed.load')" @click="picking = true" />
        <QuestPicker v-model="picking" :options="questList(store.mine)" @pick="o => open(o.mission)">
          <q-separator />
          <q-btn v-close-popup flat no-caps :icon="mdiUpload" :label="`${t('import')}…`" @click="importFile" />
        </QuestPicker>
        <Tip :icon="mdiContentSave" :label="t('ed.save')" :disable="!draft.name.trim()" @click="save" />
        <Tip :icon="mdiDownload" :label="t('ed.export')" @click="exportFile" />
        <q-btn dense color="secondary" :icon="mdiPlay" :aria-label="t('ed.test')" :disable="issues.length > 0" @click="test">
          <q-tooltip>{{ t('ed.test') }}</q-tooltip>
        </q-btn>
        <Tip :icon="mdiHelpCircleOutline" :label="t('ed.help')" @click="help = true" />
        <!-- the first error, or the tick, at the end of the first line -->
        <div class="status col row items-center justify-end no-wrap">
          <q-icon v-if="issues.length" :name="mdiAlert" color="negative" size="24px" :aria-label="issues.map(p => t(`problems.${p}`)).join(', ')">
            <q-tooltip><div v-for="p in issues" :key="p">{{ t(`problems.${p}`) }}</div></q-tooltip>
          </q-icon>
          <q-icon v-else :name="mdiCheckCircle" color="positive" size="24px" />
          <span v-if="issues.length" class="text-negative text-right">{{ t(`problems.${issues[0]}`) }}</span>
        </div>
      </div>
      <!-- tools -->
      <div class="bar row items-center">
        <Tip v-for="x in TOOLS" :key="x.id" :icon="x.icon" :label="t(`ed.${x.label}`)" :class="{ picked: tool === x.id }" @click="pick(x.id)" />
        <Tip :icon="mdiPlusCircle" :label="t('ed.creature')" @click="openCreature" />
        <Tip :icon="mdiRotateRight" :label="t('ed.rotate')" @click="rotate" />
        <Tip :icon="mdiUndo" :label="t('ed.undo')" :disable="!past.length" @click="undo" />
        <Tip :icon="mdiRedo" :label="t('ed.redo')" :disable="!future.length" @click="redo" />
        <Tip :icon="mdiInformation" :label="t('ed.info')" :class="{ picked: info }" @click="toggleInfo" />
      </div>

      <!-- pieces -->
      <nav class="column no-wrap q-gutter-y-xs">
        <q-tabs v-model="kind" dense>
          <q-tab name="door" :icon="mdiDoor" :aria-label="t('ed.doors')"><q-tooltip>{{ t('ed.doors') }}</q-tooltip></q-tab>
          <q-tab v-for="g in palette" :key="g.kind" :name="g.kind" :icon="KIND_ICONS[g.kind]" :aria-label="t(`ed.${g.kind}`)">
            <q-tooltip>{{ t(`ed.${g.kind}`) }}</q-tooltip>
          </q-tab>
        </q-tabs>
        <div class="pieces">
          <template v-if="kind === 'door'">
            <q-btn v-for="d in DOOR_KINDS" :key="d" flat dense :aria-label="t(`ed.doorKind.${d}`)" :class="{ picked: tool === 'door' && type === d }" @click="pick('door', d)">
              <img v-bind="pic(`img/${DOOR_IMG[d]}_horizontal.png`, 'door')" alt="" draggable="false">
              <q-tooltip>{{ t(`ed.doorKind.${d}`) }}</q-tooltip>
            </q-btn>
          </template>
          <q-btn v-for="p in shown" :key="p.type" flat dense :aria-label="p.def[lang]" :class="{ picked: tool === 'piece' && type === p.type }" @click="pick('piece', p.type)"
                 @pointerdown="lift($event, p.type)">
            <img v-bind="pic(`img/${p.img}`, kindOf(p.def))" alt="" draggable="false">
            <q-tooltip>{{ p.def[lang] }}</q-tooltip>
          </q-btn>
        </div>
      </nav>

      <q-card v-if="info" flat bordered>
        <q-card-section class="column q-gutter-y-sm q-pa-sm">
          <div class="text-h6"><q-icon :name="mdiInformation" /> {{ t('ed.info') }}</div>
          <div v-if="translating" class="text-caption"><q-icon :name="mdiTranslate" /> {{ t('ed.translating') }}</div>
          <q-input :model-value="field(draft.name)" outlined dense :label="t('name')" :hint="original(draft.name)" @focus="snapshot"
                   @update:model-value="v => edit(draft.name, v, s => { draft.name = s })">
            <template #prepend><q-icon :name="mdiRename" /></template>
          </q-input>
          <q-input :model-value="field(draft.description)" outlined dense autogrow type="textarea" input-style="min-height: 7em" :label="t('ed.description')" :hint="original(draft.description)"
                   @focus="snapshot" @update:model-value="v => edit(draft.description, v, s => { draft.description = s })">
            <template #prepend><q-icon :name="mdiTextBox" /></template>
          </q-input>
          <q-select v-model="draft.wandering" outlined dense emit-value map-options :options="monsterOptions" :label="t('wandering')" @focus="snapshot">
            <template #prepend><q-icon :name="mdiPaw" /></template>
            <template #option="scope">
              <q-item v-bind="scope.itemProps">
                <q-item-section avatar><img v-bind="pic(`img/${scope.opt.img}`, 'monster')" alt="" width="32"></q-item-section>
                <q-item-section>{{ scope.opt.label }}</q-item-section>
              </q-item>
            </template>
          </q-select>
        </q-card-section>
      </q-card>

      <q-card v-if="selectedPiece" flat bordered>
        <q-card-section class="column q-gutter-y-sm q-pa-sm">
          <div class="row items-center no-wrap">
            <div class="col text-h6">{{ defOf(draft, selectedPiece.type)![lang] }}</div>
            <Tip :icon="mdiRotateRight" :label="t('ed.rotate')" @click="rotate" />
            <Tip color="negative" :icon="mdiDelete" :label="t('delete')" @click="removeSelected" />
          </div>
          <q-input v-if="translating && draft.custom[selectedPiece.type]" outlined dense :label="t('name')" :hint="draft.custom[selectedPiece.type].name"
                   :model-value="field(draft.custom[selectedPiece.type].name)" @focus="snapshot"
                   @update:model-value="v => edit(draft.custom[selectedPiece!.type].name, v, () => {})" />
          <StatLine v-if="defOf(draft, selectedPiece.type)!.stats" :stats="defOf(draft, selectedPiece.type)!.stats!" />
          <div v-if="isCharacter">
            <q-input outlined dense autogrow type="textarea" :label="t('ed.defeatedText')" :model-value="field(message('defeated', selectedPiece.at))" :hint="original(message('defeated', selectedPiece.at))"
                 @focus="snapshot" @update:model-value="v => setEvent('defeated', selectedPiece!.at, v)">
          <template #prepend><q-icon :name="mdiSkull" /></template>
        </q-input>
          </div>
          <div v-if="selectedPiece.type === 'stairs'">
            <q-input outlined dense autogrow type="textarea" :label="t('ed.endText')" :model-value="field(message('end', selectedPiece.at))" :hint="original(message('end', selectedPiece.at))"
                 @focus="snapshot" @update:model-value="v => setEvent('end', selectedPiece!.at, v)">
          <template #prepend><q-icon :name="mdiStairs" /></template>
        </q-input>
          </div>
        </q-card-section>
      </q-card>

      <q-card v-if="selectedCell" flat bordered>
        <q-card-section class="column q-gutter-y-sm q-pa-sm">
          <div><q-icon :name="mdiGrid" /> {{ t('ed.cell') }} {{ selectedCell }} · {{ room ? `${t('ed.room')} ${room}` : t('ed.corridor') }}</div>
          <div v-if="room">
            <q-input outlined dense autogrow type="textarea" :label="t('ed.roomText')" :model-value="field(draft.roomTexts[room] ?? '')" :hint="original(draft.roomTexts[room] ?? '')"
                 @focus="snapshot" @update:model-value="v => setRoomText(String(v ?? ''))">
          <template #prepend><q-icon :name="mdiDoorOpen" /></template>
        </q-input>
          </div>
          <q-input outlined dense autogrow type="textarea" :label="t('ed.revealText')" :model-value="field(message('reveal', selectedCell))" :hint="original(message('reveal', selectedCell))"
                 @focus="snapshot" @update:model-value="v => setEvent('reveal', selectedCell!, v)">
          <template #prepend><q-icon :name="mdiEye" /></template>
        </q-input>
          <div class="row items-center no-wrap">
            <q-icon :name="mdiMagnify" size="24px" />
            <q-toggle :model-value="draft.searches.includes(selectedCell)" :label="t('ed.hasSearch')" @update:model-value="toggleSearch(selectedCell!)" />
          </div>
          <template v-if="draft.searches.includes(selectedCell)">
            <q-input outlined dense autogrow type="textarea" :label="t('ed.findText')" :model-value="field(message('find', selectedCell))" :hint="original(message('find', selectedCell))"
                 @focus="snapshot" @update:model-value="v => setEvent('find', selectedCell!, v)">
          <template #prepend><q-icon :name="mdiTreasureChest" /></template>
        </q-input>
          </template>
        </q-card-section>
      </q-card>

      <q-card v-if="selectedDoor" flat bordered>
        <q-card-section class="column q-gutter-y-sm q-pa-sm">
          <div class="row items-center no-wrap">
            <q-icon :name="selectedDoor.secret ? mdiEyeOff : mdiDoor" size="24px" />
            <div class="col q-ml-sm">{{ t(`ed.doorKind.${doorKind(selectedDoor)}`) }} {{ selectedDoor.a }} ↔ {{ selectedDoor.b }}</div>
            <Tip color="negative" :icon="mdiDelete" :label="t('delete')" @click="removeSelected" />
          </div>
          <div v-if="['wood', 'locked'].includes(doorKind(selectedDoor))" class="row items-center no-wrap">
            <q-icon :name="mdiLock" size="24px" />
            <q-toggle :model-value="!!selectedDoor.locked" :label="t('ed.locked')" @update:model-value="v => change(() => { selectedDoor!.locked = v })" />
          </div>
        </q-card-section>
      </q-card>
    </aside>

    <EditorHelp v-model="help" />

    <q-dialog v-model="creature.open">
      <q-card style="min-width: 320px">
        <q-card-section class="modal-head q-py-sm">
          <div class="text-h6">{{ t('ed.creature') }}</div>
        </q-card-section>
        <q-card-section class="column q-gutter-sm">
          <q-input v-model="creature.name" dense outlined :label="t('name')" />
          <div class="row items-center q-gutter-xs" role="radiogroup" :aria-label="t('ed.portrait')">
            <q-btn v-for="img in PORTRAITS" :key="img" flat dense role="radio" :aria-checked="creature.img === img" :aria-label="img.replace('.png', '')"
                   :class="{ picked: creature.img === img }" @click="creature.img = img">
              <img class="thumb" v-bind="pic(`img/${img}`, creature.npc ? 'npc' : 'monster')" alt="">
            </q-btn>
          </div>
          <div class="row q-col-gutter-sm">
            <q-input v-for="s in STATS" :key="s" v-model.number="creature[s]" class="col-4" dense outlined type="number" min="0" :label="t(s)">
              <template #prepend><q-icon :name="STAT_ICONS[s]" :color="STAT_COLORS[s]" /></template>
            </q-input>
          </div>
          <q-toggle v-model="creature.npc" :label="t('ed.isNpc')" />
          <q-toggle v-if="!creature.npc" v-model="creature.boss" :label="t('ed.isBoss')" />
          <div class="row justify-end q-gutter-sm">
            <q-btn v-close-popup unelevated color="negative" :label="t('cancel')" />
            <q-btn unelevated color="accent" label="OK" :disable="!creature.name.trim()" @click="addCreature" />
          </div>
        </q-card-section>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
import { kindOf, pic } from '../art.ts'
import {
  mdiAlert, mdiCheckCircle, mdiPaw, mdiContentSave, mdiCursorDefault, mdiDelete, mdiDoor, mdiDoorOpen, mdiDownload, mdiEraser, mdiEye,
  mdiEyeOff, mdiFilePlus, mdiFlag, mdiFolderOpen, mdiGrid, mdiHelpCircleOutline, mdiInformation, mdiLock, mdiMagnify, mdiPlay, mdiPlusCircle, mdiRedo, mdiRename,
  mdiRotateRight, mdiSkull, mdiStairs, mdiTextBox, mdiTranslate, mdiTreasureChest, mdiUndo, mdiUpload
} from '@quasar/extras/mdi-v7'
import { Notify } from 'quasar'
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import BoardGrid, { type Point } from '../components/BoardGrid.vue'
import EditorHelp from '../components/EditorHelp.vue'
import QuestPicker from '../components/QuestPicker.vue'
import StatLine from '../components/StatLine.vue'
import Tip from '../components/Tip.vue'
import { CATALOG, PORTRAITS, sectionOf, type Section } from '../game/catalog.ts'
import { newGame } from '../game/engine.ts'
import {
  canDoor, canPlace, cell, defOf, DOOR_FLAGS, DOOR_IMG, DOOR_KINDS, doorKey, doorKind, emptyMission, inBoard, makeDoor, pieceAt, problems, rc, retext, roomOf, setTr, sizeOf, tr,
  type Action, type Cell, type Door, type DoorKind, type Mission, type Piece, type Rot, type Trigger
} from '../game/mission.ts'
import { parseMission } from '../game/parse.ts'
import { KIND_ICONS, STAT_COLORS, STAT_ICONS } from '../icons.ts'
import { questList, useStore } from '../store.ts'
import { alert, box, confirm, local, pickFile } from '../ui.ts'

type Tool = 'select' | 'erase' | 'door' | 'search' | 'start' | 'piece'
const TOOLS = [
  { id: 'select', icon: mdiCursorDefault, label: 'select' },
  { id: 'erase', icon: mdiEraser, label: 'erase' },
  { id: 'search', icon: mdiMagnify, label: 'searchTool' },
  { id: 'start', icon: mdiFlag, label: 'start' }
] as const
const STATS = ['move', 'atk', 'def', 'hp', 'mp'] as const

const { t } = useI18n()
const store = useStore()
const router = useRouter()
const draft = computed(() => store.draft)
const lang = computed(() => store.settings.lang)
const issues = computed(() => problems(draft.value))

const tool = ref<Tool>('select')
/** the quest info takes the place of the properties: open to start a new quest */
const info = ref(!store.draft.name && !store.draft.pieces.length)
const help = ref(false)
const picking = ref(false)
const type = ref('')
const rot = ref<Rot>(0)
const hover = ref<Point | null>(null)
const selectedId = ref<string | null>(null)
const selectedCell = ref<Cell | null>(null)
const selectedDoorKey = ref<string | null>(null)
/** what the pointer holds: a new piece from the palette, a placed piece or a door */
const drag = ref<'new' | { id: string, dr: number, dc: number, from: Cell } | { door: Door } | null>(null)

const selectedPiece = computed(() => draft.value.pieces.find(p => p.id === selectedId.value))
const selectedDoor = computed(() => draft.value.doors.find(d => doorKey(d) === selectedDoorKey.value))
const room = computed(() => selectedCell.value ? roomOf(selectedCell.value) : '')
const isCharacter = computed(() => {
  const def = selectedPiece.value && defOf(draft.value, selectedPiece.value.type)
  return !!def && (def.boss || def.kind === 'npc')
})

const palette = computed(() => {
  const types = [...Object.keys(CATALOG), ...Object.keys(draft.value.custom)]
  return (['furniture', 'tile', 'block', 'trap', 'monster', 'npc'] as Section[]).map(kind => ({
    kind,
    items: [...new Set(types)].map(type => ({ type, def: defOf(draft.value, type)! }))
      .filter(x => !x.def.retired && sectionOf(x.def) === kind)
      .map(x => ({ ...x, img: Array.isArray(x.def.img) ? x.def.img[0] : x.def.img }))
  })).filter(g => g.items.length)
})
const kind = ref<Section | 'door'>('furniture')
const shown = computed(() => palette.value.find(g => g.kind === kind.value)?.items ?? [])
const monsterOptions = computed(() => palette.value.find(g => g.kind === 'monster')!.items.map(p => ({ value: p.type, label: p.def[lang.value], img: p.def.img })))

function pick (next: Tool, piece = '') {
  if (piece !== type.value) rot.value = 0
  tool.value = next
  type.value = piece
  select()
}

function select (s: { piece?: string, cell?: Cell, door?: string } = {}) {
  selectedId.value = s.piece ?? null
  selectedCell.value = s.cell ?? null
  selectedDoorKey.value = s.door ?? null
  if (s.piece || s.cell || s.door) info.value = false
}
function toggleInfo () {
  const next = !info.value
  select()
  info.value = next
}

/* ---------- history ---------- */
const past = ref<string[]>([])
const future = ref<string[]>([])
/** remember the current state, so that undo can come back to it (text fields call it on focus) */
function snapshot () {
  const now = JSON.stringify(draft.value)
  if (past.value.at(-1) !== now) past.value = [...past.value.slice(-99), now]
}
function change (fn: () => void) {
  snapshot()
  future.value = []
  fn()
}
function travel (from: typeof past, to: typeof past) {
  const now = JSON.stringify(draft.value)
  let last = from.value.pop()
  while (last === now) last = from.value.pop() // a field focused and not edited
  if (!last) return
  to.value.push(now)
  store.draft = JSON.parse(last)
}
const undo = () => travel(past, future)
const redo = () => travel(future, past)

/* ---------- pieces and doors ---------- */
const newId = () => `p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

const candidate = (at: Cell): Piece =>
  ({ id: type.value === 'stairs' ? draft.value.pieces.find(p => p.type === 'stairs')?.id ?? newId() : newId(), type: type.value, at, rot: rot.value })

/** "defeated" and "end" texts belong to the piece, so they travel with it */
function moveTexts (from: Cell, to?: Cell) {
  for (const on of ['defeated', 'end']) {
    const list = draft.value.events[`${on}@${from}`]
    if (!list) continue
    delete draft.value.events[`${on}@${from}`]
    if (to) draft.value.events[`${on}@${to}`] = list
  }
}

function place (p: Piece) {
  if (!canPlace(draft.value, p)) return false
  change(() => {
    const old = draft.value.pieces.find(o => o.id === p.id)
    if (old) moveTexts(old.at, p.at)
    draft.value.pieces = [...draft.value.pieces.filter(o => o.id !== p.id), p]
  })
  return true
}

function removePiece (p: Piece) {
  change(() => {
    moveTexts(p.at)
    draft.value.pieces = draft.value.pieces.filter(o => o.id !== p.id)
  })
}

function removeDoor (d: Door) {
  const key = doorKey(d)
  change(() => {
    draft.value.doors = draft.value.doors.filter(o => doorKey(o) !== key)
  })
}

function removeSelected () {
  if (selectedPiece.value) removePiece(selectedPiece.value)
  if (selectedDoor.value) removeDoor(selectedDoor.value)
  select()
}

function rotate () {
  const p = selectedPiece.value
  if (!p) { rot.value = ((rot.value + 90) % 360) as Rot; return }
  for (let step = 90; step < 360; step += 90) {
    const next = { ...p, rot: ((p.rot + step) % 360) as Rot }
    if (canPlace(draft.value, next)) return place(next)
  }
}

/** the door on the side of the cell closest to the pointer */
function doorUnder (pt: Point) {
  if (!inBoard(...rc(pt.neighbor))) return undefined
  const key = doorKey(makeDoor(pt.cell, pt.neighbor))
  return draft.value.doors.find(d => doorKey(d) === key)
}

function down (pt: Point) {
  drag.value = null
  if (tool.value === 'piece') {
    // what has just been placed is selected, ready to be edited; a click on a piece selects it
    const p = candidate(pt.cell)
    const piece = place(p) ? p : pieceAt(draft.value, pt.cell)
    if (piece) {
      select({ piece: piece.id, cell: piece.at })
      grab(piece, pt)
    }
    return
  }
  if (tool.value === 'search') return toggleSearch(pt.cell)
  if (tool.value === 'start') return toggleStart(pt.cell)
  if (tool.value === 'door') {
    const existing = doorUnder(pt)
    if (existing) return removeDoor(existing)
    if (!canDoor(pt.cell, pt.neighbor, DOOR_FLAGS[type.value as DoorKind])) return
    const door = makeDoor(pt.cell, pt.neighbor, DOOR_FLAGS[type.value as DoorKind])
    change(() => { draft.value.doors = [...draft.value.doors, door] })
    return
  }
  const piece = pieceAt(draft.value, pt.cell)
  const door = doorUnder(pt)
  if (tool.value === 'erase') {
    if (piece) removePiece(piece)
    else if (door) removeDoor(door)
    else if (draft.value.searches.includes(pt.cell)) toggleSearch(pt.cell)
    else if (draft.value.start === pt.cell) toggleStart(pt.cell)
    return
  }
  // select: near a door side wins over the piece behind it
  if (door && pt.near) {
    drag.value = { door }
    return select({ door: doorKey(door) })
  }
  select({ piece: piece?.id, cell: pt.cell })
  if (piece) grab(piece, pt)
}

function grab (piece: Piece, pt: Point) {
  const [r, c] = rc(pt.cell)
  const [pr, pc] = rc(piece.at)
  drag.value = { id: piece.id, dr: r - pr, dc: c - pc, from: pt.cell }
}
function lift (e: PointerEvent, piece: string) {
  (e.target as Element).releasePointerCapture(e.pointerId) // touch: let the board see the pointer
  pick('piece', piece)
  hover.value = null
  drag.value = 'new'
}

function dragged (pt: Point): Piece | null {
  const d = drag.value
  if (!d || d === 'new' || 'door' in d || pt.cell === d.from) return null
  const p = draft.value.pieces.find(o => o.id === d.id)
  if (!p) return null
  const [r, c] = rc(pt.cell)
  return { ...p, at: cell(r - d.dr, c - d.dc) }
}

/** the dragged door on the side under the pointer, once it has left its own */
function draggedDoor (pt: Point) {
  const d = drag.value
  if (!d || d === 'new' || !('door' in d) || !inBoard(...rc(pt.neighbor))) return null
  const { a, b, ...kept } = d.door
  const door = makeDoor(pt.cell, pt.neighbor, kept)
  if (doorKey(door) === doorKey(d.door)) return null
  return { door, from: doorKey(d.door), ok: canDoor(pt.cell, pt.neighbor, d.door) && !doorUnder(pt) }
}

/** the picture that follows the pointer */
const preview = computed(() => {
  const pt = hover.value
  if (!pt || !drag.value) return {}
  if (drag.value === 'new') return { dragPiece: candidate(pt.cell) }
  const door = draggedDoor(pt)
  if (door) return { dragDoor: door.door, lifted: door.from }
  const piece = dragged(pt)
  return piece ? { dragPiece: piece, lifted: piece.id } : {}
})

function up (pt: Point) {
  const moved = dragged(pt)
  if (moved && canPlace(draft.value, moved)) {
    place(moved)
    select({ piece: moved.id, cell: moved.at })
  }
  if (drag.value === 'new') {
    const p = candidate(pt.cell)
    if (place(p)) select({ piece: p.id, cell: p.at })
  }
  const door = draggedDoor(pt)
  if (door?.ok) {
    change(() => { draft.value.doors = [...draft.value.doors.filter(o => doorKey(o) !== door.from), door.door] })
    select({ door: doorKey(door.door) })
  }
  drag.value = null
}
/** released outside the board */
const release = () => { drag.value = null }

function pieceBox (p: Piece) {
  const [w, h] = sizeOf(defOf(draft.value, p.type)!, p.rot)
  return box(p.at, w, h)
}

/** preview of what a click would do */
const ghost = computed(() => {
  const pt = hover.value
  if (!pt) return null
  if (tool.value === 'piece') {
    const p = candidate(pt.cell)
    return { ok: canPlace(draft.value, p), style: pieceBox(p) }
  }
  const movedDoor = draggedDoor(pt)
  if (movedDoor || tool.value === 'door') {
    if (!inBoard(...rc(pt.neighbor))) return null
    const d = makeDoor(pt.cell, pt.neighbor)
    const vertical = rc(d.a)[0] === rc(d.b)[0]
    const side = box(d.b)
    return {
      ok: movedDoor ? movedDoor.ok : canDoor(pt.cell, pt.neighbor, DOOR_FLAGS[type.value as DoorKind]),
      style: { ...side, ...(vertical ? { width: '0.8%', transform: 'translateX(-50%)' } : { height: '1%', transform: 'translateY(-50%)' }) }
    }
  }
  const moved = dragged(pt)
  return moved ? { ok: canPlace(draft.value, moved), style: pieceBox(moved) } : null
})

/* ---------- texts ---------- */
const actions = (on: Trigger, at: Cell) => draft.value.events[`${on}@${at}`] ?? []
const message = (on: Trigger, at: Cell) => actions(on, at).flatMap(a => a.type === 'message' ? [a.text] : []).join('\n\n')

function write (on: Trigger, at: Cell, list: Action[]) {
  if (list.length) draft.value.events[`${on}@${at}`] = list
  else delete draft.value.events[`${on}@${at}`]
}
function setEvent (on: Trigger, at: Cell, value: string | number | null) {
  edit(message(on, at), value, text =>
    write(on, at, [...actions(on, at).filter(a => a.type !== 'message'), ...(text ? [{ type: 'message' as const, text }] : [])]))
}
function setRoomText (value: string) {
  edit(draft.value.roomTexts[room.value] ?? '', value, text => {
    if (text) draft.value.roomTexts[room.value] = text
    else delete draft.value.roomTexts[room.value]
  })
}

/* with the app in another language than the quest, the text fields write the translation */
const translating = computed(() => lang.value !== (draft.value.lang ?? 'it'))
const field = (base: string) => !translating.value ? base : tr(draft.value, base, lang.value) === base ? '' : tr(draft.value, base, lang.value)
const original = (base: string) => translating.value && base ? base : undefined
function edit (base: string, value: string | number | null, setBase: (text: string) => void) {
  const text = String(value ?? '')
  // nothing to translate yet: it is the original being written
  if (translating.value && base) return setTr(draft.value, lang.value, base, text)
  setBase(text)
  retext(draft.value, base, text)
}
// a draft with no text yet is written in the language of the app
watch(lang, l => {
  const d = draft.value
  if (!d.name && !d.description && !Object.keys(d.events).length && !Object.keys(d.roomTexts).length) d.lang = l
}, { immediate: true })
function toggleSearch (at: Cell) {
  change(() => {
    const on = draft.value.searches.includes(at)
    draft.value.searches = on ? draft.value.searches.filter(id => id !== at) : [...draft.value.searches, at]
    if (on) delete draft.value.events[`find@${at}`]
  })
}

/** where the heroes begin: it wins over the stairs */
function toggleStart (at: Cell) {
  change(() => {
    if (draft.value.start === at) delete draft.value.start
    else draft.value.start = at
  })
}

/* ---------- creatures ---------- */
const creature = reactive({ open: false, name: '', img: PORTRAITS[0], move: 6, atk: 3, def: 3, hp: 3, mp: 3, boss: true, npc: false })
function openCreature () {
  creature.name = ''
  creature.open = true
}
function addCreature () {
  const id = `c-${newId()}`
  const { name, img, npc, boss } = creature
  // a cleared number field holds '', which would make the saved quest unreadable
  const [move, atk, def, hp, mp] = STATS.map(s => Number(creature[s]) || 0)
  change(() => {
    draft.value.custom[id] = { name: name.trim(), img, move, atk, def, hp: Math.max(1, hp), mp, kind: npc ? 'npc' : 'monster', boss: !npc && boss }
  })
  creature.open = false
  pick('piece', id)
}

/* ---------- files ---------- */
const copy = (m: Mission): Mission => JSON.parse(JSON.stringify(m))

async function open (m: Mission) {
  const d = draft.value
  if ((d.pieces.length || d.doors.length) && !await confirm(t('ed.replace'))) return
  change(() => { store.draft = copy(m) })
  select()
  info.value = !m.name
}

async function importFile () {
  const file = await pickFile('.json,application/json')
  try {
    await open(parseMission(JSON.parse(await file.text())))
  } catch (e) {
    console.warn(e)
    Notify.create({ color: 'negative', message: t('badFile') })
  }
}

function save () {
  store.mine = [...store.mine.filter(m => m.name !== draft.value.name), copy(draft.value)]
  Notify.create({ color: 'positive', message: t('ed.saved') })
}

function exportFile () {
  const url = URL.createObjectURL(new Blob([JSON.stringify(draft.value, null, 1)], { type: 'application/json' }))
  Object.assign(document.createElement('a'), { href: url, download: `${draft.value.name.trim() || 'mission'}.json` }).click()
  URL.revokeObjectURL(url)
}

async function test () {
  if (store.game && !await confirm(t('overwrite'))) return
  const { game, notices } = newGame(copy(draft.value), store.heroes.slice(0, store.count))
  store.game = game
  await router.push('/play') // a route change would close the dialogs
  for (const n of notices) alert(t(`notice.${n.kind}`), local(game.mission, n.text))
}

/* ---------- keyboard ---------- */
function key (e: KeyboardEvent) {
  if (help.value || creature.open || (e.target as HTMLElement).closest('input, textarea')) return
  const k = e.key.toLowerCase()
  if (k === 'r' && !e.ctrlKey && !e.metaKey) rotate()
  else if (k === 'delete' || k === 'backspace') removeSelected()
  else if (k === 'escape') pick('select')
  else if ((e.ctrlKey || e.metaKey) && k === 'z') e.shiftKey ? redo() : undo()
  else if ((e.ctrlKey || e.metaKey) && k === 'y') redo()
  else return
  e.preventDefault()
}
onMounted(() => {
  window.addEventListener('keydown', key)
  window.addEventListener('pointerup', release)
  window.addEventListener('pointercancel', release)
})
onUnmounted(() => {
  window.removeEventListener('keydown', key)
  window.removeEventListener('pointerup', release)
  window.removeEventListener('pointercancel', release)
})
</script>

<style scoped>
.editor { grid-template-columns: minmax(0, calc((100dvh - var(--header) - 16px) * var(--board))) minmax(clamp(260px, 22vw, 360px), 1fr); grid-template-rows: minmax(0, 1fr); }
.bar { gap: 4px; }
.status { gap: 4px; min-width: 110px; line-height: 1.1; font-size: 16px; }
.status .q-icon { flex: none; }
.bar :deep(.q-btn) { min-width: 40px; min-height: 40px; }
.pieces { display: grid; gap: 4px; grid-template-columns: repeat(auto-fill, minmax(60px, 1fr)); }
.pieces .q-btn { touch-action: pan-y; }
.pieces img { width: 52px; height: 52px; object-fit: contain; }
.editor :deep(.q-tab) { min-width: 0; flex: 1 1 32px; padding: 0 2px; }
.editor :deep(.q-tabs__content) { flex-wrap: wrap; }
.editor :deep(.q-tabs__arrow) { display: none; }
.picked { outline: 2px solid var(--q-primary); background: rgba(254, 198, 107, .35); }
.thumb { width: 36px; height: 36px; object-fit: contain; }
.layer { position: absolute; pointer-events: none; }
.mark { z-index: 5; display: flex; align-items: center; justify-content: center; background: rgba(121, 85, 72, .8); color: white; }
.start-mark { z-index: 5; display: flex; align-items: center; justify-content: center; background: rgba(46, 125, 50, .8); color: white; }
.event-dot { z-index: 6; }
.event-dot::after { content: ''; position: absolute; top: 2px; right: 2px; width: 7px; height: 7px; border-radius: 50%; background: #00e5ff; }
.sel { z-index: 7; outline: 3px solid gold; }
.ghost { z-index: 10; background: rgba(0, 255, 0, .35); }
.ghost.bad { background: rgba(255, 0, 0, .45); }
</style>
