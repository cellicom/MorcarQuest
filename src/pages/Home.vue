<template>
  <q-page v-if="!choosingHeroes" class="column items-center q-pa-md">
    <div class="menu column q-gutter-y-md">
      <img class="logo" :src="art('logo.svg')" alt="">
      <div class="text-center">
        <div class="text-h3 f-hq">MorcarQuest</div>
        <div class="text-subtitle1">{{ t('subtitle') }}</div>
      </div>
      <q-btn outline no-caps align="left" size="lg" :icon="questIcon(selected)" :label="questTitle(selected)" :aria-label="t('mission')" @click="picking = true" />
      <QuestPicker v-model="picking" :options="options" :active="selected.key" @pick="o => chosen = o.key" />
      <div class="description">{{ local(selected.mission, selected.mission.description) }}</div>
      <div v-if="selected.saved" class="row justify-center items-center q-gutter-x-sm">
        <q-icon :name="LEVEL_ICONS[level]" size="28px" />
        <span>{{ t(`levelHint.${level}`) }}</span>
      </div>
      <q-btn color="secondary" size="lg" class="text-bold f-hq" :label="t('start')" @click="next" />
      <q-btn v-if="selected.saved" color="negative" :icon="mdiDelete" :label="t('clearSave')" @click="clearSave" />
      <div class="row justify-center q-gutter-sm">
        <q-btn flat no-caps :icon="mdiUpload" :label="t('import')" @click="importFile" />
        <q-btn v-if="selected.mine" flat no-caps color="negative" :icon="mdiDelete" :label="t('delete')" @click="remove(selected.mission)" />
      </div>
    </div>
  </q-page>

  <q-page v-else class="q-pa-md column no-wrap q-gutter-y-md">
    <div class="row items-center q-gutter-sm">
      <q-btn flat :icon="mdiArrowLeft" :label="t('back')" @click="choosingHeroes = false" />
      <div class="text-h5 f-hq">{{ local(selected.mission, selected.mission.name) }}</div>
    </div>
    <div class="column items-center q-gutter-y-xs">
      <div class="row items-center q-gutter-x-sm text-h6 f-hq">
        <q-icon :name="mdiAccountGroup" size="32px" />
        <span>{{ t('players') }}</span>
      </div>
      <q-btn-toggle v-model="store.count" class="players" :aria-label="t('players')" size="xl" padding="xs lg" unelevated
                    toggle-color="accent" color="white" text-color="primary"
                    :options="[1, 2, 3, 4, 5].map(n => ({ label: String(n), value: n }))" />
    </div>
      <div class="column items-center">
      <q-btn-toggle :model-value="level" :aria-label="t('difficulty')" no-caps toggle-color="accent"
                    :options="DIFFICULTIES.map(value => ({ value, label: t(`level.${value}`), icon: LEVEL_ICONS[value] }))"
                    @update:model-value="v => store.difficulty[selected.mission.name] = v" />
      <div class="text-caption q-mt-xs">{{ t(`levelHint.${level}`) }}</div>
    </div>
    <div class="heroes">
        <q-card v-for="(hero, i) in store.heroes.slice(0, store.count)" :key="i" flat bordered>
          <q-card-section class="column items-center q-gutter-y-sm">
            <q-btn round flat :aria-label="t('avatar')" @click="pickAvatar(hero)">
              <q-avatar size="96px"><img v-bind="pic(hero.avatar)" alt=""></q-avatar>
              <q-badge floating rounded color="accent"><q-icon :name="mdiCamera" /></q-badge>
              <q-tooltip>{{ t('avatar') }}</q-tooltip>
            </q-btn>
            <q-input v-model="hero.name" dense class="full-width" :label="t('name')">
              <template #prepend><q-icon :name="mdiRename" /></template>
            </q-input>
            <q-select dense class="full-width" :model-value="hero.cls" :label="t('class')" emit-value map-options
                      :options="classOptions" @update:model-value="v => setClass(hero, v)">
              <template #prepend><q-icon :name="CLASS_ICONS[hero.cls]" /></template>
              <template #option="scope">
                <q-item v-bind="scope.itemProps">
                  <q-item-section avatar><q-icon :name="CLASS_ICONS[scope.opt.value]" /></q-item-section>
                  <q-item-section>{{ scope.opt.label }}</q-item-section>
                </q-item>
              </template>
            </q-select>
            <StatLine :stats="CLASSES[hero.cls]" />
            <div class="row q-gutter-sm" style="min-height: 24px">
              <q-icon v-for="a in CLASSES[hero.cls].ability" :key="a" :name="ABILITY_ICONS[a]" size="24px" :aria-label="t(`abilities.${a}`)">
                <q-tooltip>{{ t(`abilities.${a}`) }}</q-tooltip>
              </q-icon>
            </div>
          </q-card-section>
        </q-card>
      </div>
      <div class="row justify-center">
        <q-btn color="secondary" size="lg" class="text-bold f-hq" :icon="mdiPlay" :label="t('startMission')" @click="start" />
      </div>
  </q-page>
</template>

<script setup lang="ts">
import { art, pic } from '../art.ts'
import {
  mdiAccountGroup, mdiArrowLeft, mdiCamera, mdiDelete, mdiPlay, mdiRename, mdiUpload
} from '@quasar/extras/mdi-v7'
import { Notify } from 'quasar'
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import QuestPicker, { questIcon, questTitle } from '../components/QuestPicker.vue'
import StatLine from '../components/StatLine.vue'
import Tip from '../components/Tip.vue'
import { CLASSES } from '../game/catalog.ts'
import { newGame, type Hero } from '../game/engine.ts'
import { DIFFICULTIES, type Mission } from '../game/mission.ts'
import { parseMission } from '../game/parse.ts'
import { ABILITY_ICONS, CLASS_ICONS, LEVEL_ICONS } from '../icons.ts'
import { questList, useStore } from '../store.ts'
import { alert, confirm, local, pickFile } from '../ui.ts'

const { t } = useI18n()
const store = useStore()
const router = useRouter()

/** the saved game first, then every quest */
const options = computed(() => [
  ...(store.game ? [{ key: 'saved', group: 'saved', mission: store.game.mission, mine: false, saved: true }] : []),
  ...questList(store.mine)
])
/** the saved game keeps its own difficulty; a quest, the one chosen last time */
const levelOf = (o: { mission: Mission, saved: boolean }) => (o.saved ? o.mission.difficulty : store.difficulty[o.mission.name]) ?? 'classic'
const choosingHeroes = ref(false)
const chosen = ref('')
const selected = computed(() => options.value.find(o => o.key === chosen.value) ?? options.value[0])
const level = computed(() => levelOf(selected.value))
const picking = ref(false)
const classOptions = computed(() => Object.keys(CLASSES).map(value => ({ value, label: t(`classes.${value}`) })))

/** a saved game goes on; a new quest asks for the heroes first */
function next () {
  if (selected.value.saved) router.push('/play')
  else choosingHeroes.value = true
}

async function clearSave () {
  if (await confirm(t('clearSave') + '?')) store.game = null
}

async function importFile () {
  const file = await pickFile('.json,application/json')
  try {
    const mission = parseMission(JSON.parse(await file.text()))
    mission.name ||= file.name.replace(/\.json$/i, '')
    if (store.mine.some(m => m.name === mission.name) && !await confirm(t('replaceQuest', { name: mission.name }))) return
    store.mine = [...store.mine.filter(m => m.name !== mission.name), mission]
    chosen.value = `m:${mission.name}`
  } catch (e) {
    console.warn(e)
    Notify.create({ color: 'negative', message: t('badFile') })
  }
}

async function remove (mission: Mission) {
  const { name } = mission
  if (await confirm(t('confirmDelete', { name: local(mission, name) }))) store.mine = store.mine.filter(m => m.name !== name)
}

function setClass (hero: Hero, cls: string) {
  if (hero.avatar === `heroes/${CLASSES[hero.cls].img}`) hero.avatar = `heroes/${CLASSES[cls].img}`
  hero.cls = cls
}

/** scaled down: a full photo would fill the browser storage */
async function pickAvatar (hero: Hero) {
  const file = await pickFile('image/*')
  try {
    const image = await createImageBitmap(file)
    const side = Math.min(image.width, image.height)
    const canvas = Object.assign(document.createElement('canvas'), { width: 128, height: 128 })
    canvas.getContext('2d')!.drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, 128, 128)
    hero.avatar = canvas.toDataURL('image/jpeg', 0.85)
  } catch (e) {
    console.warn(e)
    Notify.create({ color: 'negative', message: t('badFile') })
  }
}

async function start () {
  if (store.game && !await confirm(t('overwrite'))) return
  const { game, notices } = newGame({ ...selected.value.mission, difficulty: level.value }, store.heroes.slice(0, store.count))
  store.game = game
  await router.push('/play') // a route change would close the dialogs
  for (const n of notices) alert(n.room ? `${t('notice.room')} (${n.room})` : t(`notice.${n.kind}`), local(game.mission, n.text))
}
</script>

<style scoped>
.menu { width: min(560px, 100%); }
.players { border: 2px solid var(--q-accent); }
.logo { height: 200px; object-fit: contain; }
.description { min-height: 4.5em; text-align: center; }
.heroes { display: grid; align-items: start; gap: 8px; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); }
</style>
