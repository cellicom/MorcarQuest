// the sounds of MorcarQuest and PixelatedQuest, synthesised: original tunes, no samples.
// node tools/sounds/gen.mjs   (needs ffmpeg; writes public/theme/{morcarquest,pixelatedquest}/sounds/)
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'

const OUT = new URL('../../public/theme/', import.meta.url).pathname
const THEMES = { morcar: 'morcarquest', pixel: 'pixelatedquest' }
const RATE = 22050
let seed = 7
const noise = () => ((seed = (seed * 48271) % 2147483647) / 2147483647) * 2 - 1
const hz = midi => 440 * 2 ** ((midi - 69) / 12)

const WAVES = {
  sine: p => Math.sin(p * 2 * Math.PI),
  square: p => (p % 1 < .5 ? 1 : -1),
  pulse: p => (p % 1 < .25 ? 1 : -1),
  triangle: p => 4 * Math.abs((p % 1) - .5) - 1,
  // a few harmonics of a saw: warm, for strings and brass
  brass: p => [1, 2, 3, 4, 5].reduce((s, k) => s + Math.sin(p * 2 * Math.PI * k) / k, 0) * .6,
  bell: p => Math.sin(p * 2 * Math.PI) + .5 * Math.sin(p * 2 * Math.PI * 2.76) + .25 * Math.sin(p * 2 * Math.PI * 5.4)
}

/** add a note: from `at` seconds, for `len`, gliding to `to` Hz, fading in and out */
function note (buf, at, len, freq, { wave = 'sine', vol = .3, to = freq, attack = .005, release = .05, decay = 0 } = {}) {
  let phase = 0
  const start = Math.round(at * RATE), count = Math.round(len * RATE)
  for (let i = 0; i < count; i++) {
    const t = i / RATE
    phase += (freq * (to / freq) ** (i / count)) / RATE
    const env = Math.min(1, t / attack, (len - t) / release) * Math.exp(-decay * t)
    buf[(start + i) % buf.length] += WAVES[wave](phase) * vol * env
  }
}
/** add a burst of noise: `smooth` near 1 makes it dull, `hold` repeats samples for the 8-bit crunch */
function hit (buf, at, len, { vol = .3, decay = 30, smooth = 0, hold = 1 } = {}) {
  const start = Math.round(at * RATE)
  let low = 0, last = 0
  for (let i = 0; i < len * RATE; i++) {
    if (i % hold === 0) last = noise()
    low = low * smooth + last * (1 - smooth)
    buf[(start + i) % buf.length] += low * vol * Math.exp(-decay * i / RATE)
  }
}

function save (set, name, seconds, compose) {
  const buf = new Float64Array(Math.round(seconds * RATE))
  compose(buf)
  const peak = buf.reduce((m, v) => Math.max(m, Math.abs(v)), 0)
  if (!(peak > 0)) throw new Error(`${set}/${name} is silent`)
  const wav = Buffer.alloc(44 + buf.length * 2)
  wav.write('RIFF'); wav.writeUInt32LE(36 + buf.length * 2, 4); wav.write('WAVEfmt ', 8)
  wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22); wav.writeUInt32LE(RATE, 24); wav.writeUInt32LE(RATE * 2, 28)
  wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34); wav.write('data', 36); wav.writeUInt32LE(buf.length * 2, 40)
  buf.forEach((v, i) => wav.writeInt16LE(Math.round(v / peak * .8 * 32767), 44 + i * 2))
  const tmp = `${os.tmpdir()}/${set}-${name}.wav`
  fs.writeFileSync(tmp, wav)
  const dir = `${OUT}${THEMES[set]}/sounds`
  fs.mkdirSync(dir, { recursive: true })
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', tmp, '-b:a', '64k', `${dir}/${name}.mp3`])
  fs.rmSync(tmp)
}

// ---------------------------------------------------------------- PixelatedQuest: chiptune
/** eight eighth notes a bar, 0 is a rest */
function chip (buf, beat, lead, bass, drums) {
  lead.forEach((bar, b) => bar.forEach((n, i) => {
    const at = (b * 8 + i) * beat
    if (n) note(buf, at, beat * .9, hz(n), { wave: 'pulse', vol: .16 })
    note(buf, at, beat * .8, hz(bass[b] + (i % 2 ? 12 : 0)), { wave: 'triangle', vol: .3 })
    if (drums && i % 2 === 0) hit(buf, at, .08, { vol: i % 4 ? .12 : .25, hold: i % 4 ? 2 : 8 })
  }))
}
save('pixel', 'ambience', 8 * 8 * .3, buf => chip(buf, .3, [
  [69, 0, 72, 0, 76, 0, 72, 0], [74, 0, 71, 0, 67, 0, 0, 0], [65, 0, 69, 0, 72, 0, 74, 72], [71, 0, 68, 0, 64, 0, 0, 0],
  [69, 0, 76, 0, 81, 0, 79, 76], [77, 0, 74, 0, 70, 0, 0, 0], [72, 71, 69, 0, 65, 0, 64, 0], [68, 0, 71, 0, 69, 0, 0, 0]
], [45, 43, 41, 40, 45, 46, 41, 40], false))
save('pixel', 'boss', 8 * 8 * .17, buf => chip(buf, .17, [
  [76, 76, 0, 76, 79, 0, 77, 76], [75, 75, 0, 75, 78, 0, 76, 75], [76, 76, 0, 76, 83, 0, 82, 79], [77, 0, 76, 0, 75, 71, 75, 0],
  [72, 76, 79, 84, 79, 76, 72, 0], [71, 75, 78, 83, 78, 75, 71, 0], [76, 0, 77, 0, 79, 0, 80, 0], [83, 82, 83, 0, 71, 0, 0, 0]
], [40, 39, 40, 35, 36, 35, 40, 35], true))
save('pixel', 'dice_roll', .7, buf => [0, .09, .17, .24, .33, .45].forEach((at, i) => note(buf, at, .05, 300 + (i * 397) % 900, { wave: 'square', vol: .3 })))
save('pixel', 'suono_porta', .8, buf => { [40, 43, 47, 52, 55, 59].forEach((n, i) => note(buf, i * .08, .09, hz(n), { wave: 'square' })); hit(buf, .52, .25, { decay: 14, hold: 12 }) })
save('pixel', 'morte_eroe', 1.6, buf => [72, 68, 65, 60, 56].forEach((n, i) => note(buf, i * .22, i < 4 ? .2 : .7, hz(n), { wave: 'pulse', to: hz(n) * (i < 4 ? 1 : .5) })))
save('pixel', 'morte_boss_mostro', 1.5, buf => { note(buf, 0, 1.1, 520, { wave: 'square', to: 45 }); hit(buf, .1, 1.3, { vol: .5, decay: 4, hold: 14 }) })

// ---------------------------------------------------------------- MorcarQuest: drone, bells and drums
save('morcar', 'ambience', 32, buf => {
  // a slow minor progression, each chord swelling into the next
  [[38, 45, 53], [36, 43, 51], [34, 41, 50], [33, 40, 49]].forEach((chord, i) => chord.forEach(n => {
    note(buf, i * 8, 9, hz(n), { wave: 'brass', vol: .07, attack: 2.5, release: 2.5 })
    note(buf, i * 8, 9, hz(n) * 1.004, { vol: .08, attack: 2.5, release: 2.5 })
  }))
  ;[[1, 74], [4.5, 77], [7, 69], [11, 75], [15, 72], [18.5, 70], [21, 74], [26, 73], [29.5, 69]].forEach(([at, n]) => note(buf, at, 2.4, hz(n), { wave: 'bell', vol: .07, decay: 1.6 }))
  for (let at = 0; at < 32; at += 4) hit(buf, at, .8, { vol: .5, decay: 6, smooth: .985 })
})
save('morcar', 'boss', 16, buf => {
  for (let at = 0; at < 16; at += .5) {
    const beat = at / .5 % 8
    note(buf, at, .3, beat % 4 === 0 ? 70 : 92, { vol: beat % 4 === 0 ? .7 : .4, to: 40, decay: 9 })
    hit(buf, at + (beat % 2 ? .25 : 0), .12, { vol: .2, smooth: .6 })
  }
  [38, 38, 41, 37, 38, 38, 44, 43].forEach((n, i) => [0, 7, 12].forEach(k => note(buf, i * 2, 1.7, hz(n + k), { wave: 'brass', vol: .11, attack: .12, release: .3 })))
})
save('morcar', 'dice_roll', .8, buf => [0, .08, .15, .21, .3, .42, .58].forEach((at, i) => { hit(buf, at, .06, { vol: .5 - i * .04, decay: 80, smooth: .4 }); note(buf, at, .05, 700 + (i * 233) % 500, { vol: .2, decay: 60 }) }))
save('morcar', 'suono_porta', 1.4, buf => {
  for (let i = 0; i < 22; i++) note(buf, i * .035, .05, 140 + i * 9 + (i % 3) * 25, { wave: 'brass', vol: .15 })
  hit(buf, .85, .5, { vol: .8, decay: 9, smooth: .96 }); note(buf, .85, .4, 75, { vol: .5, to: 40, decay: 8 })
})
save('morcar', 'morte_eroe', 3, buf => { [50, 57, 62].forEach(n => note(buf, 0, 2.8, hz(n), { wave: 'brass', vol: .1, to: hz(n - 5), attack: .2, release: 1 })); [0, .9, 1.8].forEach(at => note(buf, at, 1.2, hz(62), { wave: 'bell', vol: .2, decay: 3 })) })
save('morcar', 'morte_boss_mostro', 2.2, buf => { [1, 1.03, 1.5].forEach(k => note(buf, 0, 1.8, 190 * k, { wave: 'brass', vol: .2, to: 48 * k, attack: .08, release: .7 })); hit(buf, .2, 2, { vol: .6, decay: 2.5, smooth: .93 }) })
console.log('12 sounds')
