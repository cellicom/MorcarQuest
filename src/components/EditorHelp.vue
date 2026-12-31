<template>
  <q-dialog :model-value="modelValue" @update:model-value="v => emit('update:modelValue', v)">
    <q-card class="help column no-wrap">
      <q-card-section class="modal-head row items-center no-wrap">
        <div class="text-h6 f-hq">{{ t('help.title') }}</div><q-space /><Tip v-close-popup :icon="mdiClose" :label="t('close')" />
      </q-card-section>
      <q-card-section class="scroll col">
        <template v-for="s in SECTIONS" :key="s.id">
          <div class="text-h6 f-hq q-mt-sm">{{ t(`help.${s.id}`) }}</div>
          <q-list separator>
            <q-item v-for="row in s.rows" :key="row.id" class="q-px-none">
              <q-item-section avatar top><q-icon :name="row.icon" size="28px" /></q-item-section>
              <q-item-section>
                <q-item-label class="text-bold">{{ t(`help.${row.id}.title`) }}</q-item-label>
                <div>{{ t(`help.${row.id}.text`) }}</div>
              </q-item-section>
            </q-item>
          </q-list>
        </template>
      </q-card-section>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import {
  mdiAlert, mdiClose, mdiContentSave, mdiCursorDefault, mdiCursorMove, mdiDelete, mdiDoor, mdiDownload, mdiEraser, mdiFilePlus, mdiFlag, mdiFolderOpen,
  mdiFormTextbox, mdiHelpCircleOutline, mdiInformation, mdiKeyboard, mdiLightbulbOn, mdiMagnify, mdiPlay, mdiPlusCircle, mdiRedo, mdiRotateRight, mdiUndo
} from '@quasar/extras/mdi-v7'
import { useI18n } from 'vue-i18n'
import { KIND_ICONS } from '../icons.ts'
import Tip from './Tip.vue'

defineProps<{ modelValue: boolean }>()
const emit = defineEmits<{ 'update:modelValue': [boolean] }>()
const { t } = useI18n()

const rows = (list: [string, string][]) => list.map(([id, icon]) => ({ id, icon }))
/** in the order of the buttons on screen */
const SECTIONS = [
  { id: 'start', rows: rows([['example', mdiLightbulbOn], ['drag', mdiCursorMove]]) },
  { id: 'files', rows: rows([['new', mdiFilePlus], ['open', mdiFolderOpen], ['save', mdiContentSave], ['export', mdiDownload], ['play', mdiPlay], ['help', mdiHelpCircleOutline]]) },
  { id: 'tools', rows: rows([['select', mdiCursorDefault], ['erase', mdiEraser], ['treasure', mdiMagnify], ['startSquare', mdiFlag], ['creature', mdiPlusCircle], ['rotate', mdiRotateRight], ['undo', mdiUndo], ['redo', mdiRedo], ['info', mdiInformation]]) },
  { id: 'pieces', rows: rows([['doors', mdiDoor], ['furniture', KIND_ICONS.furniture], ['tile', KIND_ICONS.tile], ['block', KIND_ICONS.block], ['trap', KIND_ICONS.trap], ['monster', KIND_ICONS.monster]]) },
  { id: 'more', rows: rows([['properties', mdiFormTextbox], ['remove', mdiDelete], ['checks', mdiAlert], ['keys', mdiKeyboard]]) }
]
</script>

<style scoped>
.help { width: min(720px, 100%); max-height: 85vh; }
</style>
