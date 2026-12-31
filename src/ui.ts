import { Dialog } from 'quasar'
import { speak } from './audio.ts'
import { COLS, rc, ROWS, tr, type Cell, type Mission } from './game/mission.ts'
import { i18n } from './i18n.ts'

/** a text of the quest in the language of the app */
export const local = (m: Mission, text: string) => tr(m, text, i18n.global.locale.value as 'it' | 'en')

/** dialog buttons are filled, not text only */
const button = (label: string, color = 'accent') => ({ label, color, unelevated: true, flat: false, padding: 'sm xl' })

/** CSS position of a w x h block of cells */
export function box (at: Cell, w = 1, h = 1) {
  const [r, c] = rc(at)
  return {
    left: `${(c - 1) / COLS * 100}%`, top: `${(r - 1) / ROWS * 100}%`,
    width: `${w / COLS * 100}%`, height: `${h / ROWS * 100}%`
  }
}

export const confirm = (message: string, ok?: string, cancel?: string) => new Promise<boolean>(resolve => {
  const t = i18n.global.t
  Dialog.create({ title: t('confirmTitle'), message, persistent: true, ok: button(ok ?? t('yes')), cancel: button(cancel ?? t('no'), 'negative') })
    .onOk(() => resolve(true)).onCancel(() => resolve(false))
})

/** one dialog at a time, in order */
let queue: Promise<void> = Promise.resolve()
export function alert (title: string, message: string) {
  queue = queue.then(() => new Promise<void>(resolve => {
    speak(`${title}. ${message}`)
    Dialog.create({ title, message, ok: button('OK') }).onDismiss(() => resolve())
  }))
  return queue
}

export function pickFile (accept: string): Promise<File> {
  return new Promise(resolve => {
    const input = Object.assign(document.createElement('input'), { type: 'file', accept })
    input.onchange = () => input.files?.[0] && resolve(input.files[0])
    input.click()
  })
}
