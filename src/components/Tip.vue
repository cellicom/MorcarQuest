<template>
  <q-btn dense flat :aria-label="label" :icon="icon">
    <q-tooltip>{{ label }}</q-tooltip>
    <slot />
  </q-btn>
</template>

<script setup lang="ts">
/* icon-only button: the label stays available to tooltips and screen readers */
defineProps<{ icon: string, label: string }>()
</script>
