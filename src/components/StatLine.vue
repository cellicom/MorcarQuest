<template>
  <span class="stats">
    <span v-for="s in ORDER.filter(k => stats[k] !== undefined)" :key="s" :aria-label="`${t(s)} ${stats[s]}`">
      <q-icon :name="STAT_ICONS[s]" :color="STAT_COLORS[s]" /><b>{{ stats[s] }}</b>
      <q-tooltip>{{ t(s) }}</q-tooltip>
    </span>
  </span>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { STAT_COLORS, STAT_ICONS } from '../icons.ts'

const ORDER = ['atk', 'def', 'move', 'hp', 'mp'] as const
defineProps<{ stats: Partial<Record<typeof ORDER[number], number>> }>()
const { t } = useI18n()
</script>

<style>
.stats { display: inline-flex; flex-wrap: wrap; gap: 2px 8px; align-items: center; }
.stats > span { display: inline-flex; align-items: center; gap: 2px; white-space: nowrap; }
</style>
