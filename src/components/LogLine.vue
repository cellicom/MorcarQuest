<template>
  <span class="logline" role="img" :aria-label="text">
    <template v-if="entry.parts">
      <template v-for="(p, i) in entry.parts" :key="i">
        <!-- subject | action | the rest -->
        <i v-if="i === 1 || i === 2" class="sep" />
        <q-icon v-if="typeof p === 'object' && 'icon' in p" :name="LOG_ICONS[p.icon]" />
        <img v-else-if="typeof p === 'object'" v-bind="picture(p)" alt="">
        <span v-else>{{ p }}</span>
      </template>
    </template>
    <template v-else>{{ text }}</template>
    <q-tooltip v-if="entry.parts">{{ text }}</q-tooltip>
  </span>
</template>

<script setup lang="ts">
import { kindOf, pic } from '../art.ts'
import { computed } from 'vue'
import type { Game, LogPart } from '../game/engine.ts'
import { defOf } from '../game/mission.ts'
import { LOG_ICONS } from '../icons.ts'
import { local } from '../ui.ts'

const props = defineProps<{ game: Game, entry: Game['log'][number] }>()
/* words stay available as tooltip and to screen readers */
const text = computed(() => local(props.game.mission, props.entry.text))

/** pictures are looked up when shown: a photo stored in every entry would fill the storage */
const picture = (p: Extract<LogPart, { hero: number } | { type: string }>) => {
  if ('hero' in p) return pic(props.game.heroes[p.hero]?.avatar ?? 'heroes/YeOldeInn.Morcar_EU.png')
  const def = defOf(props.game.mission, p.type)!
  return pic(`img/${def.img}`, kindOf(def))
}
</script>

<style>
.logline .q-icon, .logline img, .logline span { vertical-align: middle; margin-right: 3px; }
.logline .q-icon { font-size: 20px; }
.logline img { width: 22px; height: 22px; object-fit: contain; border-radius: 50%; }
.logline .sep { display: inline-block; width: 1px; height: 18px; margin: 0 7px 0 4px; vertical-align: middle; background: currentcolor; opacity: .35; }
</style>
