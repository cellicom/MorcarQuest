import 'quasar/src/css/index.sass'
import './style.css'
import { createPinia } from 'pinia'
import { AppFullscreen, Dialog, Notify, Quasar } from 'quasar'
import iconSet from 'quasar/icon-set/svg-mdi-v7.js'
import { createApp } from 'vue'
import { createRouter, createWebHashHistory } from 'vue-router'
import App from './App.vue'
import { i18n } from './i18n.ts'
import Editor from './pages/Editor.vue'
import Home from './pages/Home.vue'
import Play from './pages/Play.vue'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', component: Home },
    { path: '/play', component: Play },
    { path: '/editor', component: Editor },
    { path: '/:rest(.*)', redirect: '/' }
  ]
})

createApp(App).use(createPinia()).use(router).use(i18n).use(Quasar, { iconSet, plugins: { AppFullscreen, Dialog, Notify } }).mount('#app')
