<template>
  <q-dialog>
    <q-card class="licenses">
      <q-card-section class="modal-head row items-center no-wrap">
        <div class="text-h6 f-hq">{{ t('licenses') }}</div><q-space /><Tip v-close-popup :icon="mdiClose" :label="t('close')" />
      </q-card-section>
      <q-card-section class="q-gutter-y-md">
        <section>
          <div class="text-subtitle1 text-bold">{{ t('legal.title') }}</div>
          <p v-for="k in ['project', 'marks', 'assets', 'heroscribe', 'own', 'warranty']" :key="k">{{ t(`legal.${k}`) }}</p>
        </section>
        <section>
          <div class="text-subtitle1 text-bold">{{ t('legal.software') }}</div>
          <ul>
            <li v-for="l in LIBS" :key="l.name"><a :href="l.url" target="_blank" rel="noopener noreferrer">{{ l.name }}</a>: {{ l.licence }}, © {{ l.by }}</li>
          </ul>
        </section>
        <section>
          <div class="text-subtitle1 text-bold">MIT License</div>
          <p class="text-caption">{{ MIT }}</p>
        </section>
      </q-card-section>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { mdiClose } from '@quasar/extras/mdi-v7'
import { useI18n } from 'vue-i18n'
import Tip from './Tip.vue'

const { t } = useI18n()

const LIBS = [
  { name: 'Vue', licence: 'MIT', by: '2018-present Yuxi (Evan) You', url: 'https://github.com/vuejs/core' },
  { name: 'Quasar and @quasar/extras', licence: 'MIT', by: '2015-present Razvan Stoenescu', url: 'https://github.com/quasarframework/quasar' },
  { name: 'Pinia', licence: 'MIT', by: '2019-present Eduardo San Martin Morote', url: 'https://github.com/vuejs/pinia' },
  { name: 'Vue Router', licence: 'MIT', by: '2019-present Eduardo San Martin Morote', url: 'https://github.com/vuejs/router' },
  { name: 'Vue I18n', licence: 'MIT', by: '2020 kazuya kawaguchi', url: 'https://github.com/intlify/vue-i18n' },
  { name: 'Material Design Icons', licence: 'Apache License 2.0', by: 'Pictogrammers', url: 'https://pictogrammers.com/docs/general/license/' },
  { name: 'HeroScribe', licence: 'GNU GPL 2', by: '2003-2014 Flavio & Valerio Chierichetti', url: 'https://www.gnu.org/licenses/old-licenses/gpl-2.0.html' }
]

// the licence asks for its own words, so it is not translated
const MIT = 'Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.'
</script>

<style scoped>
.licenses { width: min(560px, 100%); }
.licenses a { color: var(--q-accent); font-weight: bold; }
.licenses p { margin: 0 0 8px; }
.licenses ul { margin: 0; padding-left: 20px; }
</style>
