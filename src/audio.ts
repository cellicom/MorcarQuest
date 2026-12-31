import { themeDir } from './art.ts'
import { useStore } from './store.ts'

const music = new Audio()
music.loop = true

let wanted = false
// browsers block audio until the first click: after a reload, start it then
addEventListener('pointerdown', () => { if (wanted && music.paused) music.play().catch(() => {}) })

export function playMusic (track: 'ambience' | 'boss' | null) {
  wanted = !!track && useStore().settings.bgm
  if (!track || !wanted) return music.pause()
  // the classic ambience is the only track that is not an mp3
  const file = track === 'boss' ? 'boss.mp3' : useStore().settings.art === 'heroquest' ? 'ambience.m4a' : 'ambience.mp3'
  const src = `${themeDir()}/sounds/${file}`
  if (!music.src.endsWith(src)) music.src = src
  music.play().catch(() => {})
}

export function sound (name: 'dice_roll' | 'morte_boss_mostro' | 'morte_eroe' | 'suono_porta') {
  if (useStore().settings.se) new Audio(`${themeDir()}/sounds/${name}.mp3`).play().catch(() => {})
}

export function speak (text: string) {
  const { settings } = useStore()
  if (!settings.tts || !window.speechSynthesis) return
  const msg = new SpeechSynthesisUtterance(text)
  msg.lang = settings.lang
  speechSynthesis.cancel()
  speechSynthesis.speak(msg)
}
