<template>
  <q-dialog v-model="open">
    <q-card class="picker column no-wrap">
      <q-card-section class="q-gutter-y-sm">
        <q-input v-model="query" dense outlined clearable autofocus :label="t('searchQuest')">
          <template #prepend><q-icon :name="mdiMagnify" /></template>
        </q-input>
        <div class="row q-gutter-xs">
          <q-chip v-for="g in groups" :key="g" clickable :color="group === g ? 'accent' : undefined" :text-color="group === g ? 'white' : undefined"
                  :aria-pressed="group === g" @click="group = group === g ? '' : g">
            {{ t(`books.${g}`) }}
          </q-chip>
        </div>
      </q-card-section>
      <q-separator />
      <q-list class="col scroll">
        <template v-for="(o, i) in found" :key="o.key">
          <q-item-label v-if="o.group !== found[i - 1]?.group" header class="f-hq">{{ t(`books.${o.group}`) }}</q-item-label>
          <q-item v-close-popup clickable :active="o.key === active" @click="emit('pick', o)">
            <q-item-section avatar><q-icon :name="questIcon(o)" /></q-item-section>
            <q-item-section>{{ questTitle(o) }}</q-item-section>
            <q-item-section v-if="store.done[o.mission.name]" side>
              <q-icon :name="mdiCheckCircle" color="positive" :aria-label="t('completed')" :title="t('completed')" />
            </q-item-section>
          </q-item>
        </template>
        <q-item v-if="!found.length"><q-item-section>{{ t('noQuestFound') }}</q-item-section></q-item>
      </q-list>
      <slot />
    </q-card>
  </q-dialog>
</template>

<script lang="ts">
import { mdiBookOpenPageVariant, mdiContentSave, mdiPencilRuler } from '@quasar/extras/mdi-v7'
import type { Mission } from '../game/mission.ts'
import { i18n } from '../i18n.ts'
import { local } from '../ui.ts'

export interface Quest { key: string, group: string, mission: Mission, mine: boolean, saved: boolean }

/** only the saved game shows its difficulty: a new quest chooses it with the heroes */
export const questTitle = (o: Quest) => local(o.mission, o.mission.name) +
  (o.saved ? ` · ${i18n.global.t(`level.${o.mission.difficulty ?? 'classic'}`)}` : '')
export const questIcon = (o: Quest) => o.saved ? mdiContentSave : o.mine ? mdiPencilRuler : mdiBookOpenPageVariant
</script>

<script setup lang="ts">
import { mdiCheckCircle, mdiMagnify } from '@quasar/extras/mdi-v7'
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useStore } from '../store.ts'

const props = defineProps<{ options: Quest[], active?: string }>()
const emit = defineEmits<{ pick: [Quest] }>()
const open = defineModel<boolean>({ required: true })
const { t } = useI18n()
const store = useStore()

const query = ref<string | null>('')
/** the book shown alone; '' shows them all */
const group = ref('')
const groups = computed(() => [...new Set(props.options.map(o => o.group))])
const found = computed(() => {
  const q = (query.value ?? '').trim().toLowerCase()
  return props.options.filter(o => (!group.value || o.group === group.value) && questTitle(o).toLowerCase().includes(q))
})
watch(open, v => {
  if (!v) return
  query.value = ''
  if (!groups.value.includes(group.value)) group.value = ''
})
</script>

<style scoped>
.picker { width: min(560px, 95vw); height: 80vh; }
</style>
