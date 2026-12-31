<template>
  <q-layout view="hHh lpR fFf">
    <q-header class="bg-heroquest text-white">
      <q-toolbar class="bar">
        <q-avatar size="30px"><img :src="art('logo.svg')" alt=""></q-avatar>
        <q-toolbar-title><span class="gt-xs">MorcarQuest</span></q-toolbar-title>
        <Tip to="/" :icon="mdiHome" :label="t('home')" />
        <Tip v-if="store.game" to="/play" :icon="mdiSwordCross" :label="t('resume')" />
        <Tip to="/editor" :icon="mdiPencilRuler" :label="t('editor')" />
        <Tip :icon="store.settings.bgm ? mdiMusic : mdiMusicOff" :label="t('bgm')" :aria-pressed="store.settings.bgm"
             @click="store.settings.bgm = !store.settings.bgm" />
        <Tip :icon="mdiCog" :label="t('settings')" @click="open = true" />
      </q-toolbar>
    </q-header>
    <q-page-container><router-view /></q-page-container>
    <!-- "colour the icons": one filter per kind of piece -->
    <svg width="0" height="0" style="position: absolute" aria-hidden="true">
      <filter v-for="(colour, kind) in TINTS" :id="`tint-${kind}`" :key="kind" color-interpolation-filters="sRGB">
        <feColorMatrix type="matrix" :values="matrix(colour)" />
      </filter>
    </svg>
    <q-dialog v-model="open">
      <q-card style="width: min(400px, 100%)">
        <q-card-section class="modal-head row items-center no-wrap q-py-sm">
          <div class="text-h6">{{ t('settings') }}</div><q-space /><Tip v-close-popup :icon="mdiClose" :label="t('close')" />
        </q-card-section>
        <q-card-section class="column q-gutter-sm">
          <div class="row no-wrap q-gutter-sm">
            <q-btn v-for="s in toggles" :key="s.key" stack unelevated no-caps dense class="col switch" :icon="s.icon" :label="t(s.key)"
                   :color="store.settings[s.key] ? 'accent' : 'grey-4'" :text-color="store.settings[s.key] ? 'white' : 'grey-8'"
                   :aria-pressed="store.settings[s.key]" :disable="s.key === 'color' && store.settings.art === 'pixel'"
                   @click="store.settings[s.key] = !store.settings[s.key]" />
            <q-btn v-if="$q.fullscreen.isCapable" stack unelevated no-caps dense class="col switch" :label="t('fullscreen')"
                   :icon="$q.fullscreen.isActive ? mdiFullscreenExit : mdiFullscreen"
                   :color="$q.fullscreen.isActive ? 'accent' : 'grey-4'" :text-color="$q.fullscreen.isActive ? 'white' : 'grey-8'"
                   :aria-pressed="$q.fullscreen.isActive" @click="$q.fullscreen.toggle()" />
          </div>
          <div class="text-subtitle2">{{ t('art') }}</div>
          <q-btn-toggle v-model="store.settings.art" spread stack unelevated no-caps toggle-color="accent" color="grey-4" text-color="grey-8" :options="ARTS" />
          <div class="row items-center no-wrap q-gutter-sm">
            <q-icon :name="mdiTranslate" size="24px" />
            <q-btn v-for="l in LANGS" :key="l.value" flat dense class="flag" :class="{ on: store.settings.lang === l.value }"
                   :aria-label="l.label" :aria-pressed="store.settings.lang === l.value" @click="store.settings.lang = l.value">
              <img :src="`flags/${l.value}.svg`" alt="">
              <q-tooltip>{{ l.label }}</q-tooltip>
            </q-btn>
          </div>
          <div class="row no-wrap q-gutter-sm">
            <q-btn unelevated class="col" color="accent" :icon="mdiInformation" :label="t('about')" @click="about = true" />
            <q-btn unelevated class="col" color="accent" :icon="mdiScaleBalance" :label="t('licenses')" @click="licenses = true" />
          </div>
        </q-card-section>
      </q-card>
    </q-dialog>
    <q-dialog v-model="about">
      <q-card class="about">
        <q-card-section class="modal-head row items-center no-wrap">
          <div class="text-h6 f-hq">{{ t('about') }}</div><q-space /><Tip v-close-popup :icon="mdiClose" :label="t('close')" />
        </q-card-section>
        <q-card-section class="column items-center text-center q-gutter-y-md">
          <img class="about-logo" :src="art('logo.svg')" alt="">
          <div>
            <div class="text-h5 f-hq">MorcarQuest</div>
            <div class="text-caption">v{{ version }}</div>
          </div>
          <div>{{ t('aboutText') }}</div>
          <q-separator class="self-stretch" />
          <div>
            {{ t('createdWith') }} <span class="text-negative" role="img" aria-label="love">&#9829;</span> {{ t('createdBy') }}
            <a href="https://linktr.ee/cellicom" target="_blank" rel="noopener noreferrer">cellicom</a>
          </div>
        </q-card-section>
      </q-card>
    </q-dialog>
    <LicensesDialog v-model="licenses" />
  </q-layout>
</template>

<script setup lang="ts">
import {
  mdiAccountVoice, mdiClose, mdiCog, mdiFullscreen, mdiFullscreenExit, mdiHome, mdiInformation, mdiPalette, mdiMusic, mdiMusicOff, mdiPencilRuler, mdiScaleBalance, mdiShieldSword, mdiSpaceInvaders, mdiWizardHat, mdiSwordCross, mdiTranslate, mdiVolumeHigh
} from '@quasar/extras/mdi-v7'
import { ref, watch, watchEffect } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import { art, TINTS } from './art.ts'
import { playMusic } from './audio.ts'
import LicensesDialog from './components/LicensesDialog.vue'
import Tip from './components/Tip.vue'
import { version } from '../package.json'
import { useStore } from './store.ts'

const { t } = useI18n()
const store = useStore()
const route = useRoute()
const open = ref(false)
const about = ref(false)
const licenses = ref(false)
const LANGS = [{ value: 'it', label: 'Italiano' }, { value: 'en', label: 'English' }] as const
const toggles = [{ key: 'bgm', icon: mdiMusic }, { key: 'se', icon: mdiVolumeHigh }, { key: 'tts', icon: mdiAccountVoice }, { key: 'color', icon: mdiPalette }] as const
const ARTS = [
  { value: 'morcar', label: 'MorcarQuest', icon: mdiWizardHat },
  { value: 'pixel', label: 'PixelatedQuest', icon: mdiSpaceInvaders },
  { value: 'heroquest', label: 'HeroQuest', icon: mdiShieldSword }
]

/** black to the colour, white to white: each channel is colour + (1 - colour) * brightness */
const matrix = (colour: string) => [1, 3, 5].map(i => parseInt(colour.slice(i, i + 2), 16) / 255)
  .map(c => `${[0.21, 0.72, 0.07].map(l => (l * (1 - c)).toFixed(4)).join(' ')} 0 ${c.toFixed(4)}`).join(' ') + ' 0 0 0 1 0'

// the chosen set and the colours reach the whole page, the tab icon included
watchEffect(() => {
  document.body.classList.toggle('morcar', store.settings.art === 'morcar')
  document.body.classList.toggle('pixel', store.settings.art === 'pixel')
  // the pixel sprites come already in colour
  document.body.classList.toggle('tinted', store.settings.color && store.settings.art !== 'pixel')
  document.querySelector<HTMLLinkElement>('link[rel=icon]')!.href = art('favicon.png')
})

// the game page starts the music it needs; anywhere else it stops
watch(() => route.path, path => { if (path !== '/play') playMusic(null) })
</script>

<style scoped>
.bar { min-height: var(--header); height: var(--header); }
.switch { font-size: 12px; line-height: 1.2; padding: 6px 2px; }
.flag img { width: 42px; height: 28px; display: block; box-shadow: 0 0 2px #0008; }
.flag { opacity: .45; }
.flag.on { opacity: 1; outline: 3px solid var(--q-accent); }
.about { width: min(440px, 100%); }
.about-logo { height: 140px; }
.about a { color: var(--q-accent); font-weight: bold; }
</style>
