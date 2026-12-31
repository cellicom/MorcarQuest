// MorcarQuest art: original drawings, one SVG for every picture of the HeroQuest set, same names and proportions.
// node tools/morcar-art/gen.mjs   (writes public/theme/morcarquest/; stops if a picture has no drawing)
import fs from 'node:fs'

const THEMES = new URL('../../public/theme/', import.meta.url).pathname
const CLASSIC = THEMES + 'heroquest/'
const OUT = THEMES + 'morcarquest/'
const INK = '#221a2e', PAPER = '#efe5cc', MID = '#8d8298'

const n = v => Math.round(v * 10) / 10
const svg = (w, h, body, attrs = '') => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${n(w)} ${n(h)}"${attrs}>${body}</svg>`
const path = (d, fill = INK, stroke = 'none', sw = 0, extra = '') => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`
const line = (d, sw = 4, color = INK) => path(d, 'none', color, sw)
const rect = (x, y, w, h, fill = PAPER, stroke = INK, sw = 4, r = 3) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`
const dot = (x, y, r, fill = INK, stroke = 'none', sw = 0) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`
const text = (x, y, s, size, fill = INK) => `<text x="${x}" y="${y}" font-family="Georgia, serif" font-weight="bold" font-size="${size}" text-anchor="middle" fill="${fill}">${s}</text>`
const mirror = (s, w = 100) => s + `<g transform="translate(${w} 0) scale(-1 1)">${s}</g>`
/** repeatable scatter, so every run draws the same thing */
const rnd = seed => () => (seed = (seed * 48271) % 2147483647) / 2147483647

/** a round stairwell seen from above: wedge steps winding down into the dark around a post */
function stairwell (x, y, r, [light, mid, ink]) {
  const at = (i, d) => `${n(x + d * Math.cos(i * Math.PI / 6))} ${n(y + d * Math.sin(i * Math.PI / 6))}`
  const steps = Array.from({ length: 12 }, (_, i) =>
    path(`M${x} ${y} L${at(i, r)} A${r} ${r} 0 0 1 ${at(i + 1, r)}Z`, i < 11 ? light : ink, ink, r * .04) +
    // the shadow cast by the step above widens on the way down
    path(`M${x} ${y} L${at(i, r)} A${r} ${r} 0 0 1 ${at(i + .1 + i * .055, r)}Z`, i < 7 ? mid : ink)).join('')
  return dot(x, y, r, light) + steps + dot(x, y, r, 'none', ink, r * .09) + dot(x, y, r * .2, ink) + dot(x, y, r * .08, light)
}

// ---------------------------------------------------------------- creature tokens (100 x 100)
/** a weapon or tool behind the lower right corner of the head */
const blade = 'M74 84 L90 40 L94 34 L94 44 L80 86Z'
const PROPS = {
  sword: path(blade, INK, PAPER, 2) + line('M70 74 L88 82', 5),
  axe: line('M78 86 L88 30', 5) + path('M84 30 Q100 28 98 52 Q90 42 82 46Z', INK, PAPER, 1.5),
  halberd: line('M76 88 L90 16', 5) + path('M90 8 L96 24 L86 30 L76 22 Q84 26 88 20Z', INK, PAPER, 1.5),
  bow: line('M78 24 Q102 54 78 86', 5) + line('M78 24 L78 86', 1.8) + line('M66 56 L92 52', 2.5),
  crossbow: line('M70 40 Q86 28 96 52', 5) + line('M70 40 L96 52 M78 58 L90 34', 2.5) + line('M80 52 L72 86', 6),
  staff: line('M84 88 L86 30', 5) + dot(86, 22, 8, PAPER, INK, 4),
  dagger: path('M80 70 L86 46 L92 70Z', INK, PAPER, 2) + line('M78 72 H94 M86 72 V84', 4),
  shield: path('M66 56 H94 Q94 82 80 92 Q66 82 66 56Z', PAPER, INK, 4) + line('M80 60 V86 M70 68 H90', 3)
}
const frame = body => path('M50 2 L91.6 26 V74 L50 98 L8.4 74 V26Z', PAPER, INK, 5) + path('M50 9 L85.5 29.5 V70.5 L50 91 L14.5 70.5 V29.5Z', 'none', MID, 1.2) +
  `<g transform="translate(9 9) scale(.82)">${body}</g>`

const FACES = {
}

/* monsters and elves are drawn in line on a skin tone: pale for elves and men, grey for greenskins and beasts */
const skin = (d, fill = PAPER, sw = 3.5) => path(d, fill, INK, sw)
/** an almond eye under a slanted lid; `lean` lifts the outer corner */
const eyes = (y, gap, w, lean = 3, pupil = 2.6) => mirror(path(`M${50 - gap - w} ${y - lean} Q${50 - gap - w / 2} ${y - w / 2 - lean / 2} ${50 - gap} ${y} Q${50 - gap - w / 2} ${y + w / 2 - lean / 2} ${50 - gap - w} ${y - lean}Z`, PAPER, INK, 2) + dot(50 - gap - w * .45, y - lean * .4, pupil))
const brows = (y, gap, w, lean = 6, sw = 4) => mirror(line(`M${50 - gap - w} ${y - lean} L${50 - gap} ${y}`, sw))
const torso = (fill = INK) => skin('M24 96 Q26 76 50 76 Q74 76 76 96Z', fill)

/* ---- elves: long ears pointing up, narrow face, flowing hair ---- */
const elfEars = mirror(skin('M32 52 Q16 40 12 6 Q30 22 38 40Z') + line('M31 45 Q21 34 17 17', 2))
const elf = ({ back = '', top, mouth = line('M45 69 Q50 72 55 69', 2.5), front = '' }) =>
  back + torso(MID) + elfEars + skin('M32 36 Q34 20 50 20 Q66 20 68 36 Q68 58 58 72 Q50 82 42 72 Q32 58 32 36Z') +
  brows(44, 5, 11, 4, 2.5) + eyes(50, 5, 12, 4) + line('M50 50 L48 61 L51 62', 2) + mouth + top + front
const longHair = path('M30 30 Q12 56 20 88 L34 84 Q26 64 34 46Z', INK) + path('M70 30 Q88 56 80 88 L66 84 Q74 64 66 46Z', INK)
const fringe = path('M31 40 Q30 14 50 14 Q70 14 69 40 Q62 24 52 27 Q56 30 54 34 Q44 24 31 40Z')
const leafHelm = skin('M30 40 Q30 18 50 2 Q70 18 70 40 Q60 32 54 34 L50 46 L46 34 Q40 32 30 40Z', INK, 2) + line('M50 8 V30 M50 18 Q42 20 37 28 M50 18 Q58 20 63 28', 2.2, PAPER)
const quiver = line('M70 60 L84 24 M76 64 L92 32', 3) + path('M84 24 L80 12 L90 18Z M92 32 L90 20 L98 28Z') + skin('M66 56 L82 62 L74 92 L60 86Z', INK, 2)

/* ---- greenskins: ears out to the sides, big noses, tusks ---- */
const tusks = (y, h) => mirror(path(`M36 ${y} Q34 ${y - h * .6} 39 ${y - h} Q42 ${y - h * .5} 45 ${y - 1}Z`, PAPER, INK, 2.2))
const goblinEars = mirror(skin('M32 46 Q14 40 1 22 Q4 52 30 64Z', MID) + line('M29 52 Q17 48 9 37', 2.5))
const goblin = (hat = '') => torso(INK) + goblinEars +
  skin('M30 40 Q32 20 50 20 Q68 20 70 40 Q70 60 58 74 L50 86 L42 74 Q30 60 30 40Z', MID) +
  line('M46 20 Q44 8 36 6 M52 20 Q54 10 62 9', 2.5) + brows(42, 3, 15, 10) + eyes(49, 5, 13, 6, 2.8) +
  skin('M46 46 Q48 60 40 66 Q50 76 58 66 Q54 62 54 46', MID, 2.8) +
  path('M35 68 Q50 76 65 68 Q60 82 50 82 Q40 82 35 68Z') + path('M39 71 L42 76 L45 72 L48 77 L50 73 L53 77 L56 72 L59 76 L61 71Z', PAPER) + hat
const orcHead = skin('M26 40 Q28 22 50 22 Q72 22 74 40 L78 62 Q74 82 50 84 Q26 82 22 62Z', MID)
const orcEars = mirror(skin('M28 42 L8 34 Q10 52 26 58Z', MID))
const orc = ({ hat = path('M45 24 L40 4 L48 12 L50 0 L54 12 L62 5 L56 24Z'), extra = '', prop = '' } = {}) => torso(INK) + orcEars + orcHead +
  skin('M28 40 Q38 34 50 42 Q62 34 72 40 L68 46 Q58 42 50 49 Q42 42 32 46Z', INK, 2) + eyes(52, 7, 11, 3) +
  skin('M42 56 Q50 50 58 56 Q58 64 50 64 Q42 64 42 56Z', MID, 2.5) + dot(46, 59, 2.2) + dot(54, 59, 2.2) +
  path('M32 70 Q50 64 68 70 Q64 80 50 80 Q36 80 32 70Z') + tusks(76, 18) + hat + extra + prop
const ogreHead = skin('M22 46 Q22 14 50 14 Q78 14 78 46 Q86 70 68 82 Q50 90 32 82 Q14 70 22 46Z', MID)
const ogre = ({ hat = skin('M42 16 Q38 2 52 2 Q66 4 58 18Z', INK, 2) + line('M42 18 H58', 4), extra = '', prop = '' } = {}) => torso(INK) +
  mirror(skin('M24 40 Q10 36 12 50 Q14 60 26 56Z', MID)) + ogreHead + brows(42, 6, 14, 3, 5) + eyes(49, 9, 9, 1, 2.4) +
  skin('M40 52 Q50 46 60 52 Q64 64 50 62 Q36 64 40 52Z', MID, 2.5) + dot(45, 58, 2) + dot(55, 58, 2) +
  line('M34 70 Q50 64 66 70', 3.5) + tusks(73, 13) + line('M40 80 Q50 84 60 80', 2) + dot(68, 62, 2) + dot(30, 34, 1.8) + hat + extra + prop

/* ---- the dead ---- */
const skullHead = skin('M26 44 Q26 16 50 16 Q74 16 74 44 Q74 56 66 60 L64 76 Q50 82 36 76 L34 60 Q26 56 26 44Z') +
  mirror(path('M32 42 Q40 34 47 44 Q45 56 35 53Z') + dot(41, 46, 1.8, PAPER)) + path('M50 54 L45 64 H55Z') +
  line('M37 68 H63 M43 64 V74 M50 64 V76 M57 64 V74', 2) + line('M58 18 L54 28 L60 32', 2)
const ribs = line('M50 80 V96 M36 84 Q50 80 64 84 M38 91 Q50 87 62 91', 3.5)
const zombie = torso(INK) + skin('M28 34 Q30 16 52 18 Q74 20 72 42 L68 70 Q58 84 44 80 Q30 74 28 56Z', MID) +
  line('M30 28 L24 14 M36 22 L34 8 M62 20 L70 8 M70 28 L80 22', 3) +
  dot(39, 45, 9, PAPER, INK, 2.5) + dot(40, 47, 2.6) + path('M54 46 Q61 40 68 46 Q62 52 54 46Z') + line('M54 38 L68 42', 3) +
  line('M50 48 L46 60 L52 61', 2.5) + path('M36 66 Q50 62 64 68 L60 76 Q48 72 40 76Z') + path('M41 67 L44 72 L48 66 L52 72 L56 67 L59 72 L61 68Z', PAPER) +
  line('M32 30 L46 34 M35 27 L36 35 M41 29 L42 37', 2)
const mummy = torso(PAPER) + line('M30 84 L70 92 M28 93 L72 82', 2.5) + skin('M28 44 Q28 16 50 16 Q72 16 72 44 Q72 74 50 82 Q28 74 28 44Z') +
  path('M31 40 Q50 34 69 42 L68 54 Q50 48 32 52Z') + dot(41, 46, 4, PAPER) + dot(41, 46, 1.6) +
  line('M30 30 L68 24 M29 38 L71 32 M30 58 L70 66 M34 68 L66 56 M40 76 L64 70 M36 22 L66 36', 2.2) + line('M70 56 Q82 62 80 78 L84 86', 3)

/* ---- helmets of men and of Chaos ---- */
const chaos = (prop = '') => mirror(skin('M32 34 Q8 36 6 6 Q18 24 36 20Z', PAPER)) + torso(INK) + line('M32 90 L50 80 L68 90', 3, PAPER) +
  skin('M28 34 Q30 14 50 12 Q70 14 72 34 L70 66 L58 80 L50 72 L42 80 L30 66Z', MID) +
  path('M33 40 L47 46 L47 68 L53 68 L53 46 L67 40 L66 52 L56 56 L56 72 H44 L44 56 L34 52Z') + mirror(dot(40, 47, 2.4, PAPER)) +
  line('M50 14 V40', 3) + mirror(dot(34, 30, 2)) + prop
/** a plain soldier: face, stubble and whatever he wears */
const man = ({ hat, mouth = line('M43 70 H57', 3), prop = '', extra = '' }) => torso(MID) + line('M50 76 V96', 2.5) +
  skin('M31 38 Q32 22 50 22 Q68 22 69 38 Q69 62 60 74 Q50 82 40 74 Q31 62 31 38Z') + brows(46, 5, 11, 2, 3.5) + eyes(51, 6, 10, 1, 2.4) +
  line('M50 52 L47 63 L52 63', 2.2) + mouth + extra + hat + prop
const kettle = skin('M28 38 Q30 12 50 12 Q70 12 72 38Z', MID) + line('M20 39 H80', 5) + line('M50 13 V37', 2.5)
const nasal = skin('M28 42 Q30 10 50 8 Q70 10 72 42 L54 38 L52 58 L48 58 L46 38Z', MID) + line('M50 9 V36', 2.5)

/* ---- beasts ---- */
const rat = ({ fur = MID, extra = '' } = {}) => torso(INK) + mirror(dot(24, 30, 17, fur, INK, 3.5) + dot(24, 30, 9, PAPER, INK, 2)) +
  skin('M28 44 Q30 22 50 22 Q70 22 72 44 Q68 62 58 74 L50 88 L42 74 Q32 62 28 44Z', fur) + brows(42, 5, 12, 8, 3.5) + eyes(48, 7, 10, 5) +
  skin('M43 80 Q50 74 57 80 Q54 88 50 88 Q46 88 43 80Z', INK, 2) + path('M45 87 V97 H49.5 V88 M50.5 88 V97 H55 V87', PAPER, INK, 2) +
  mirror(line('M42 74 L10 66 M42 78 L12 80 M43 70 L16 56', 1.8)) + extra
const shag = (r, inner, points) => 'M' + Array.from({ length: points * 2 }, (_, i) => { const a = i * Math.PI / points, k = i % 2 ? inner : r; return `${n(50 + Math.cos(a) * k)} ${n(48 + Math.sin(a) * k)}` }).join('L') + 'Z'
const wolfMouth = path('M36 68 Q50 62 64 68 Q60 84 50 84 Q40 84 36 68Z') + path('M39 68 L42 76 L46 67Z M61 68 L58 76 L54 67Z M45 82 L48 76 L51 83Z M55 82 L52 76 L50 83Z', PAPER)

Object.assign(FACES, {
  Elf_EU: elf({ back: longHair + quiver, top: fringe + line('M34 33 Q50 27 66 33', 2.5, PAPER) + dot(50, 30, 3, PAPER) }),
  ElfFemale: elf({ back: longHair, mouth: path('M43 68 Q50 65 57 68 Q50 75 43 68Z'), top: fringe + line('M34 33 Q50 27 66 33', 2.5, PAPER) + dot(50, 30, 3.5, PAPER) + mirror(line('M37 45 L32 41 M40 43 L37 38', 1.8)) }),
  Millandriell: elf({ back: longHair, top: fringe + skin('M36 20 L38 4 L44 13 L50 1 L56 13 L62 4 L64 20Z', PAPER, 2.5) + mirror(line('M37 45 L32 41 M40 43 L37 38', 1.8)) }),
  ElvenWarrior: elf({ back: longHair, top: leafHelm, front: PROPS.sword }),
  ElvenArcher: elf({ back: quiver + path('M62 20 Q92 24 90 72 Q80 52 68 50Z'), top: fringe + line('M32 34 Q50 26 68 34', 4), front: PROPS.bow }),

  Goblin: goblin(),
  IceGremlin: goblin(skin('M34 30 L46 8 L50 24 L60 2 L66 30 Q50 20 34 30Z', PAPER, 2.5)),
  Orc: orc(),
  OrcShaman: orc({ hat: mirror(path('M34 26 Q14 18 14 2 Q30 6 42 24Z', PAPER, INK, 2.5) + line('M36 24 Q24 16 18 7', 1.5)) + line('M30 30 Q50 22 70 30', 4) + dot(50, 27, 5, PAPER, INK, 2.5), prop: PROPS.staff }),
  OgreWarrior: ogre({ prop: PROPS.dagger }),
  OgreChampion: ogre({ hat: nasal, prop: PROPS.axe }),
  OgreChieftain: ogre({ hat: mirror(skin('M34 22 Q14 20 12 2 Q24 14 42 14Z')) + line('M24 34 Q50 20 76 34', 6), prop: PROPS.axe }),
  OgreLord: ogre({ hat: skin('M28 26 L28 4 L39 14 L50 1 L61 14 L72 4 L72 26 Q50 18 28 26Z', PAPER, 3) + dot(50, 18, 3.5) + mirror(dot(37, 20, 2)), prop: PROPS.halberd }),
  Troll: torso(INK) + mirror(skin('M30 36 Q6 38 6 66 Q10 82 16 70 Q16 56 30 52Z', MID)) + skin('M28 34 Q30 18 50 18 Q70 18 72 34 L78 66 Q66 88 50 86 Q34 88 22 66Z', MID) +
    line('M38 20 L32 6 M48 18 L48 2 M58 19 L66 7', 3) + brows(40, 2, 18, 2, 5) + eyes(46, 8, 9, 0, 2.2) + skin('M43 46 Q50 40 57 46 L60 66 Q50 74 40 66Z', MID, 2.8) +
    line('M34 74 Q50 68 66 74', 3.5) + tusks(77, 12) + dot(65, 58, 2.5) + dot(34, 62, 2),
  Fimir: torso(MID) + skin('M32 34 Q34 16 50 16 Q66 16 68 34 L72 60 Q66 76 58 78 L50 92 L42 78 Q34 76 28 60Z', MID) +
    skin('M44 18 L50 0 L56 18Z M30 30 L18 16 L36 22Z M70 30 L82 16 L64 22Z', INK, 2) + dot(50, 42, 13, PAPER, INK, 3) + dot(50, 43, 5.5) + dot(52, 41, 1.6, PAPER) + line('M34 28 Q50 20 66 28', 4.5) +
    path('M36 64 Q50 60 64 64 L50 74Z') + path('M39 64 L42 72 L45 63Z M55 63 L58 72 L61 64Z', PAPER) + line('M44 80 L50 90 L56 80', 2.5) + mirror(line('M33 52 Q37 55 34 58 M38 56 Q42 59 39 62', 1.6)),
  Gargoyle: mirror(skin('M36 46 L4 4 L8 30 L0 30 L10 46 L4 58 L18 58 L20 74 L36 66Z', INK, 2) + line('M32 46 L8 10 M32 52 L6 45 M33 58 L18 66', 1.8, PAPER)) +
    skin('M36 30 Q22 24 24 4 Q32 20 46 24Z M64 30 Q78 24 76 4 Q68 20 54 24Z') + skin('M30 40 Q32 22 50 22 Q68 22 70 40 L66 68 Q58 82 50 82 Q42 82 34 68Z', MID) +
    brows(40, 2, 17, 9, 4.5) + eyes(47, 6, 12, 6) + line('M46 52 L44 58 M54 52 L56 58', 2.5) + wolfMouth + line('M58 26 L54 32 L58 36', 1.8),

  Skeleton: torso(INK).replace(INK, PAPER) + ribs + skullHead,
  MagicSkull: line('M22 20 L8 6 M78 20 L92 6 M14 46 H0 M86 46 H100 M26 76 L14 88 M74 76 L86 88', 4) + line('M50 14 V0', 4) + skullHead,
  Zombie: zombie,
  Mummy: mummy,

  ChaosWarrior: chaos(),
  ChaosWarlock: chaos(PROPS.staff),
  Crossbowman: man({ hat: kettle, prop: PROPS.crossbow }),
  Halberdier: man({ hat: nasal, prop: PROPS.halberd, extra: path('M36 66 Q50 60 64 66 Q62 80 50 82 Q38 80 36 66Z') + line('M44 70 H56', 2.5, PAPER), mouth: '' }),
  Swordsman: man({ hat: skin('M29 38 Q28 12 50 12 Q72 12 71 38 Q50 28 29 38Z', INK, 2) + line('M50 14 Q70 4 80 14', 4), mouth: path('M38 66 Q50 60 62 66 L58 70 L50 66 L42 70Z') + line('M45 73 H55', 2.5), prop: PROPS.sword }),
  Scout: man({ hat: skin('M28 36 Q34 14 56 14 Q72 18 74 34Z', INK, 2) + path('M64 22 Q78 0 94 6 Q86 16 68 26Z', PAPER, INK, 2), mouth: line('M42 68 Q50 73 58 68', 2.8), prop: PROPS.shield }),

  Necromancer: path('M16 90 Q10 14 50 4 Q90 14 84 90 L68 80 Q76 32 50 24 Q24 32 32 80Z') + skullHead + line('M30 26 Q50 12 70 26', 3, PAPER) + PROPS.staff,
  HighMage: torso(INK) + skin('M34 40 Q34 28 50 28 Q66 28 66 40 Q66 60 50 70 Q34 60 34 40Z') + brows(44, 4, 11, 5, 3) + eyes(49, 5, 10, 3) + line('M50 50 L47 60 L52 60', 2.2) +
    skin('M32 60 Q42 66 50 62 Q58 66 68 60 Q66 84 50 98 Q34 84 32 60Z') + line('M42 70 L46 88 M50 70 V92 M58 70 L54 88', 1.8) +
    skin('M16 38 Q50 24 84 38 L66 34 Q62 16 72 2 Q50 6 34 34Z', INK, 2) + dot(54, 20, 3, PAPER) + PROPS.staff,
  StormMaster: path('M2 6 L24 8 L16 22 L28 20 L4 48 L13 28 L2 30Z') + torso(INK) + skin('M32 40 Q32 26 50 26 Q68 26 68 40 Q68 60 50 72 Q32 60 32 40Z') +
    brows(44, 3, 13, 7, 4) + eyes(49, 5, 11, 4) + line('M50 50 L46 61 L52 61', 2.2) + path('M38 66 Q50 60 62 66 Q70 78 60 92 L58 80 L50 96 L42 80 L40 92 Q30 78 38 66Z') +
    skin('M28 38 Q22 8 50 8 Q78 8 72 38 Q50 24 28 38Z', MID) + line('M30 26 Q48 8 68 18 M34 32 Q56 18 72 30', 2) + dot(50, 24, 4.5, PAPER, INK, 2.5) + PROPS.staff,
  WhiteSeer: path('M14 92 Q8 14 50 6 Q92 14 86 92 L70 82 Q78 32 50 26 Q22 32 30 82Z', PAPER, INK, 3.5) +
    rat({ fur: PAPER }) + line('M26 24 Q50 4 74 24', 4) + dot(50, 30, 4, INK) + PROPS.staff,

  Skaven: rat(),
  RatOgre: rat({ extra: line('M32 24 L44 38 M33 32 L39 26 M37 37 L43 31', 2.5) + tusks(78, 14) }),
  Yeti: skin(shag(46, 36, 14), PAPER, 3) + skin('M28 44 Q30 28 50 30 Q70 28 72 44 Q74 70 50 80 Q26 70 28 44Z', MID) +
    skin('M34 36 Q18 24 22 6 Q28 22 44 28Z M66 36 Q82 24 78 6 Q72 22 56 28Z', INK, 2) + brows(42, 3, 14, 7, 4.5) + eyes(49, 6, 10, 4) +
    path('M43 55 Q50 51 57 55 Q55 61 50 61 Q45 61 43 55Z') + wolfMouth,
  PolarWarbear: torso(MID) + mirror(dot(25, 28, 12, PAPER, INK, 3.5) + dot(25, 28, 5, MID)) + skin('M22 48 Q24 22 50 22 Q76 22 78 48 Q76 74 50 82 Q24 74 22 48Z') +
    brows(40, 7, 12, 4, 3.5) + eyes(47, 9, 9, 2, 3) + skin('M35 58 Q50 46 65 58 Q68 80 50 80 Q32 80 35 58Z', PAPER, 2.5) +
    path('M43 56 Q50 52 57 56 Q56 64 50 64 Q44 64 43 56Z') + line('M50 64 V69 M41 73 Q50 68 59 73', 2.5) + path('M43 72 L45 78 L48 71Z M57 72 L55 78 L52 71Z', PAPER, INK, 1.2) +
    line('M70 30 L60 56 M64 28 L58 44', 2),
  EyeOfChaos: line('M50 4 V22 M50 78 V96 M14 14 L28 28 M86 14 L72 28 M14 86 L28 72 M86 86 L72 72', 6) + path('M6 50 Q50 10 94 50 Q50 90 6 50Z') + dot(50, 50, 18, PAPER) + path('M50 34 Q58 50 50 66 Q42 50 50 34Z')
})

/* ---- heroes ---- */
const bigSword = path('M76 76 L88 24 L93 14 L96 26 L86 80Z', PAPER, INK, 2.5) + line('M70 70 L92 78 M80 76 L76 90', 5)
const beardLong = skin('M30 54 Q40 62 50 58 Q60 62 70 54 Q70 80 50 100 Q30 80 30 54Z') + line('M40 68 L46 90 M50 68 V94 M60 68 L54 90', 1.8)
const heroes = {
  Barbarian_EU: path('M28 30 Q8 56 14 92 L34 84 Q26 60 36 44Z M72 30 Q92 56 86 92 L66 84 Q74 60 64 44Z') + torso(MID) + line('M26 92 L34 84 L40 90 L46 82 M54 82 L60 90 L66 84 L74 92', 3) +
    skin('M29 36 Q30 18 50 18 Q70 18 71 36 L69 62 L60 78 L40 78 L31 62Z') + brows(45, 5, 13, 3, 5) + eyes(51, 6, 11, 2) + line('M50 50 L46 63 L53 64', 2.5) +
    path('M38 68 Q50 64 62 68 L59 73 Q50 70 41 73Z') + line('M62 38 L70 56', 2) + path('M27 36 Q28 10 50 12 Q72 10 73 36 Q62 22 50 26 Q38 22 27 36Z') + line('M29 34 Q50 26 71 34', 5) + bigSword,
  Dwarf_EU: torso(INK) + skin('M28 40 Q30 22 50 22 Q70 22 72 40 Q74 60 50 66 Q26 60 28 40Z') + brows(40, 5, 14, 2, 5) + eyes(46, 7, 9, 1, 2.4) +
    skin('M26 50 Q36 60 50 56 Q64 60 74 50 Q80 76 62 88 L58 78 L50 98 L42 78 L38 88 Q20 76 26 50Z', MID) + line('M36 66 L40 80 M50 68 V88 M64 66 L60 80', 2) +
    skin('M50 62 Q38 60 30 70 Q42 72 50 68 Q58 72 70 70 Q62 60 50 62Z') + skin('M43 46 Q50 40 57 46 Q62 60 50 62 Q38 60 43 46Z') +
    skin('M26 36 Q28 8 50 8 Q72 8 74 36 Q50 28 26 36Z', INK, 2) + line('M50 10 V30', 3, PAPER) + mirror(skin('M28 26 Q10 22 10 4 Q18 16 34 16Z')) + PROPS.axe,
  Wizard_EU: torso(INK) + skin('M33 40 Q34 30 50 30 Q66 30 67 40 Q66 58 50 68 Q34 58 33 40Z') + brows(43, 4, 12, 0, 4) + eyes(49, 6, 9, 0, 2.2) + line('M50 50 L47 59 L52 59', 2) +
    beardLong + skin('M36 62 Q44 56 50 62 Q56 56 64 62 Q56 68 50 65 Q44 68 36 62Z') +
    skin('M14 40 Q50 24 86 40 L68 36 Q62 14 80 0 Q50 2 32 36Z', MID) + path('M52 14 L55 21 L62 22 L57 27 L59 34 L52 30 L46 34 L48 27 L43 22 L50 21Z', PAPER, INK, 1.5) + PROPS.staff,
  'DragonStrike.Thief_EU': path('M14 96 Q8 18 50 6 Q92 18 86 96Z', INK) + skin('M32 40 Q34 26 50 26 Q66 26 68 40 Q68 62 50 76 Q32 62 32 40Z') +
    path('M32 42 Q50 36 68 42 L67 54 Q58 58 52 50 H48 Q42 58 33 54Z', INK) + mirror(path('M37 47 Q42 43 46 48 Q42 52 37 47Z', PAPER) + dot(42, 48, 1.8)) +
    line('M50 56 L48 61 L52 62', 2) + line('M42 67 Q52 72 60 64', 2.8) + line('M22 90 Q50 70 78 90', 3, PAPER) + PROPS.dagger,
  'DragonStrike.Wizard_EU': path('M16 94 Q10 16 50 6 Q90 16 84 94Z', MID, INK, 3.5) + torso(INK) + skin('M32 40 Q34 24 50 24 Q66 24 68 40 Q68 62 50 76 Q32 62 32 40Z') +
    brows(43, 5, 11, 1, 3) + eyes(49, 6, 10, 1) + line('M50 50 L47 61 L52 61', 2) + line('M43 68 H57', 3) + line('M22 40 Q36 12 50 16 Q64 12 78 40', 4) + dot(50, 26, 3.5) + PROPS.staff,
  'YeOldeInn.Morcar_EU': mirror(skin('M32 32 C8 20 0 46 14 58 C22 64 30 56 24 50 C14 50 14 38 30 44Z')) + path('M18 96 Q18 60 30 44 L70 44 Q82 60 82 96Z') +
    skin('M32 34 Q34 18 50 18 Q66 18 68 34 L64 58 L50 80 L36 58Z', MID) + path('M30 36 Q32 12 50 12 Q68 12 70 36 L58 26 L50 34 L42 26Z') +
    brows(40, 3, 15, 10, 4.5) + mirror(path('M34 44 L46 49 L36 52Z', PAPER, INK, 1.5) + dot(41, 49, 1.6)) + line('M50 46 L46 60 L53 60', 2.2) +
    path('M39 65 Q50 62 61 65 L57 69 Q50 66 43 69Z') + path('M44 72 L50 96 L56 72 Q50 76 44 72Z') + line('M28 92 L50 84 L72 92', 3, PAPER),

  /* ---- people met in the quests ---- */
  'TheMageOfTheMirror.Prospector_EU': man({ hat: skin('M16 36 Q30 30 30 20 Q50 4 70 20 Q70 30 84 36 Q50 30 16 36Z', MID), mouth: '' }) +
    skin('M34 62 Q42 68 50 64 Q58 68 66 62 Q64 82 50 90 Q36 82 34 62Z') + line('M72 92 L86 40 M74 40 Q88 26 100 44', 5),
  Kelvinos: torso(INK) + skin('M30 36 Q32 18 50 18 Q68 18 70 36 L68 62 Q60 76 50 78 Q40 76 32 62Z', MID) + brows(44, 5, 12, 6, 4.5) + eyes(50, 6, 10, 3) + line('M50 50 L46 62 L53 62', 2.4) +
    path('M34 62 Q50 58 66 62 Q64 88 50 94 Q36 88 34 62Z') + line('M42 68 Q50 64 58 68', 2.5, PAPER) + path('M28 40 Q24 8 50 12 Q76 8 72 40 Q62 20 50 28 Q38 20 28 40Z') + PROPS.sword,
  Archmage: path('M22 90 Q14 20 50 14 Q86 20 78 90 L66 80 Q72 34 50 32 Q28 34 34 80Z') + torso(INK) + skin('M33 40 Q34 24 50 24 Q66 24 67 40 Q66 60 50 72 Q34 60 33 40Z') +
    brows(43, 5, 11, 5, 3) + eyes(49, 5, 11, 4) + line('M50 50 L48 60 L51 61', 2) + line('M44 67 H56', 2.5) + line('M31 34 Q50 24 69 34', 3.5) + dot(50, 28, 4.5, PAPER, INK, 2.5) + PROPS.staff,
  NpcKnight: torso(PAPER) + line('M50 78 V96 M40 86 H60', 4) + skin('M31 38 Q32 22 50 22 Q68 22 69 38 Q69 62 60 72 Q50 80 40 72 Q31 62 31 38Z') + brows(44, 5, 11, 1) + eyes(50, 6, 10, 0, 2.4) +
    line('M50 50 L47 60 L52 60', 2.2) + path('M34 66 Q42 58 50 63 Q58 58 66 66 Q58 64 50 69 Q42 64 34 66Z') + line('M44 72 H56', 2.5) +
    skin('M27 40 Q28 8 50 8 Q72 8 73 40 L66 34 Q50 28 34 34Z', MID) + mirror(skin('M28 36 L34 66 L27 60Z', MID, 2.5)) + path('M50 10 Q48 -2 64 0 Q84 2 92 18 Q76 10 66 14Z'),
  NpcPrincess: path('M24 30 Q10 60 18 92 Q30 86 34 92 L38 50Z M76 30 Q90 60 82 92 Q70 86 66 92 L62 50Z') + torso(PAPER) + line('M38 80 Q50 90 62 80', 2.5) + dot(50, 87, 3.5) +
    skin('M33 36 Q34 22 50 22 Q66 22 67 36 Q67 58 58 70 Q50 78 42 70 Q33 58 33 36Z') + brows(43, 6, 10, 2, 2.2) + eyes(49, 6, 11, 3) + mirror(line('M36 45 L31 41 M39 43 L36 38', 1.8)) +
    line('M50 51 L49 59 L51 60', 1.8) + path('M43 66 Q47 63 50 65 Q53 63 57 66 Q50 74 43 66Z') + mirror(dot(31, 58, 3.5, PAPER, INK, 2)) +
    path('M31 38 Q28 14 50 14 Q72 14 69 38 Q62 24 46 28 Q36 28 31 38Z') + skin('M36 20 L38 4 L44 12 L50 0 L56 12 L62 4 L64 20Z', PAPER, 2.5) + dot(50, 15, 2.5),
  NpcWoman: torso(MID) + skin('M33 38 Q34 24 50 24 Q66 24 67 38 Q67 60 58 70 Q50 78 42 70 Q33 60 33 38Z') + brows(44, 5, 10, -2, 2.5) + eyes(50, 6, 10, -1, 2.4) +
    line('M50 52 L48 60 L51 61', 1.8) + line('M44 69 Q50 66 56 69', 2.5) + line('M39 55 L40 60', 2) + skin('M22 70 Q14 12 50 12 Q86 12 78 70 L68 58 Q72 30 50 30 Q28 30 32 58Z', PAPER) + line('M30 26 Q50 18 70 26 M22 70 L34 82 M78 70 L66 82', 2.5),
  NpcChild: torso(MID) + mirror(dot(24, 56, 7, PAPER, INK, 3)) + skin('M26 50 Q26 24 50 24 Q74 24 74 50 Q74 74 50 78 Q26 74 26 50Z') + brows(44, 7, 11, -3, 2.5) +
    mirror(dot(39, 53, 7, PAPER, INK, 2.2) + dot(40, 54, 3.8) + dot(41.5, 52.5, 1.2, PAPER)) + line('M48 62 Q50 64 52 62', 2) + path('M45 69 Q50 66 55 69 Q50 73 45 69Z') + mirror(line('M30 62 L36 63', 1.5)) +
    path('M25 46 Q22 18 50 18 Q78 18 75 46 Q68 34 62 38 Q58 28 52 36 Q46 28 38 38 Q32 34 25 46Z') + line('M48 19 Q44 8 54 6', 3.5),
  NpcCitizen: torso(PAPER) + line('M34 80 L42 90 L38 96 M64 82 L58 94', 2.5) + skin('M31 38 Q32 22 50 22 Q68 22 69 38 Q68 62 60 72 Q50 82 40 72 Q32 62 31 38Z') + brows(45, 5, 11, -5, 3) +
    dot(39, 51, 8, MID) + line('M34 51 H44', 2.5) + path('M54 51 Q60 46 66 50 Q60 55 54 51Z', PAPER, INK, 2) + dot(60, 50.5, 2.4) + line('M50 52 L46 61 L53 63', 2.2) +
    path('M41 71 Q50 63 59 71 Q50 69 41 71Z') + mirror(line('M38 66 L39 68 M42 76 L43 78', 2)) + skin('M28 38 Q30 14 52 16 Q74 18 71 42 L58 30 L30 42Z') + line('M34 30 L62 20 M40 36 L68 28', 2) + line('M68 56 Q72 62 68 66 Q64 62 68 56', 2.2),
  NpcNoble: torso(INK) + skin('M22 96 Q20 72 36 70 Q50 86 64 70 Q80 72 78 96 L66 92 Q50 100 34 92Z') + mirror(dot(30, 84, 2)) + skin('M32 36 Q34 22 50 22 Q66 22 68 36 Q68 58 58 70 Q50 76 42 70 Q32 58 32 36Z') +
    brows(43, 5, 11, 4, 3) + eyes(49, 6, 10, 1, 2.4) + line('M50 48 L46 60 L53 60', 2.2) + line('M39 65 Q50 60 61 65', 3) + path('M45 70 Q50 68 55 70 L50 80Z') +
    skin('M24 34 Q22 8 52 10 Q84 8 78 34 Q50 24 24 34Z', MID) + path('M66 14 Q80 -4 96 4 Q84 8 74 22Z', PAPER, INK, 2) + dot(36, 24, 3.5, PAPER, INK, 2),
  NpcDwarfPriest: path('M16 94 Q10 14 50 6 Q90 14 84 94Z', PAPER, INK, 3.5) + skin('M30 42 Q32 24 50 24 Q68 24 70 42 Q72 58 50 64 Q28 58 30 42Z') + brows(42, 5, 13, -1, 5) + eyes(48, 7, 9, 0, 2.2) +
    skin('M28 52 Q38 62 50 58 Q62 62 72 52 Q76 82 50 96 Q24 82 28 52Z', MID) + skin('M50 62 Q40 60 32 70 Q42 72 50 68 Q58 72 68 70 Q60 60 50 62Z') + skin('M43 48 Q50 42 57 48 Q60 60 50 62 Q40 60 43 48Z') +
    line('M50 74 V94 M42 80 H58', 6) + line('M50 74 V94 M42 80 H58', 2, PAPER) + line('M28 32 Q50 14 72 32', 3),
  NpcMage: torso(MID) + skin('M31 38 Q32 20 50 20 Q68 20 69 38 Q68 60 50 70 Q32 60 31 38Z') + brows(41, 4, 13, -4, 5) + eyes(48, 6, 10, 0, 2.2) + mirror(line('M34 54 Q39 57 43 55', 1.5)) + line('M50 48 L46 60 L53 60', 2.2) +
    beardLong.replace('M30 54', 'M32 60') + skin('M34 64 Q44 56 50 62 Q56 56 66 64 Q56 68 50 65 Q44 68 34 64Z') + skin('M30 30 Q34 8 50 8 Q66 8 70 30 Q50 22 30 30Z', INK, 2) +
    mirror(path('M31 34 Q20 38 22 58 Q28 50 33 46Z', PAPER, INK, 2)) + dot(50, 92, 7, PAPER, INK, 3) + dot(50, 92, 2.5),
  NpcHun: torso(INK) + skin('M31 36 Q32 24 50 24 Q68 24 69 36 L68 58 Q60 74 50 76 Q40 74 32 58Z', MID) + brows(43, 4, 13, 7, 3.5) + mirror(path('M34 48 Q40 46 46 50 Q40 52 34 48Z', PAPER, INK, 1.8) + dot(41, 49.5, 1.8)) +
    line('M50 46 L45 59 L54 59', 2.2) + path('M50 62 Q38 62 32 68 Q26 76 28 90 Q34 72 46 68 H54 Q66 72 72 90 Q74 76 68 68 Q62 62 50 62Z') + line('M45 70 H55', 2) + path('M47 74 H53 L50 86Z') +
    skin('M22 36 Q24 30 30 30 Q30 4 50 2 Q70 4 70 30 Q76 30 78 36 L72 40 L66 34 L58 38 L50 32 L42 38 L34 34 L28 40Z', INK, 2) + line('M34 20 L38 28 M46 14 L48 24 M60 16 L58 26', 2, PAPER) + PROPS.bow,
  NpcElfScout: elf({ back: path('M18 96 Q10 14 50 4 Q90 14 82 96Z', MID, INK, 3.5) + quiver, top: fringe + line('M28 36 Q50 4 72 36', 5), front: line('M30 86 Q50 74 70 86', 3, PAPER) })
}
Object.assign(FACES, heroes)

/** two-square figures (200 x 100) */
const BEASTS = {
  // side view, snarling to the right: ruff, bushy tail, four clawed legs
  GiantWolf: path('M40 44 Q14 40 8 14 Q22 26 30 24 Q24 34 46 34Z', MID, INK, 4) +
    path('M58 62 L52 76 L40 84 H54 L66 76 L72 64Z M132 62 L126 78 L116 85 H130 L140 76 L146 62Z', INK) +
    path('M34 46 Q48 28 76 32 L90 22 L94 32 L106 18 L110 30 L126 16 L128 30 L142 28 L138 46 Q146 62 130 68 Q100 62 74 70 Q44 72 34 46Z', MID, INK, 4) +
    path('M46 58 Q40 70 48 76 L40 88 H58 L62 74 L76 66Z M112 64 L116 78 L104 89 H122 L130 76 L134 60Z', MID, INK, 4) +
    path('M126 34 L132 6 L146 24 L160 8 L162 30 L190 40 Q196 46 188 50 L166 52 L184 62 Q176 74 156 70 Q130 72 124 56Z', MID, INK, 4) +
    path('M160 50 L188 50 L182 62 L162 58Z') + path('M165 50 L168 56 L172 50 L176 57 L180 50 L183 55 L185 50Z M170 61 L173 55 L177 62Z', PAPER) +
    path('M144 36 L160 42 L148 46Z', PAPER, INK, 2) + dot(151, 42, 2.4) + dot(190, 44, 4.5) +
    line('M58 40 L66 48 M76 40 L82 52 M94 36 L100 46 M110 40 L114 52 M52 52 L58 60 M128 62 L136 56 M18 24 L28 32', 2.5) +
    line('M42 88 L38 92 M50 88 L48 93 M58 88 L58 93 M106 89 L104 93 M114 89 L114 93 M122 89 L124 93', 2.5),
  // a hunched giant of fur and ice: spikes down the back, ram horns, both fists on the ground
  FrozenHorror: path('M28 46 L14 18 L40 34 L44 6 L60 28 L76 2 L84 26 L108 6 L106 30 L128 18 L118 40Z', PAPER, INK, 3.5) +
    path('M44 6 L50 30 M76 2 L74 26 M108 6 L96 30', 'none', MID, 2) +
    path('M52 68 L40 90 H68 L74 74Z', INK) +
    path('M18 64 Q18 34 52 30 Q92 18 126 34 L140 48 L126 74 Q96 66 72 78 Q28 90 18 64Z', MID, INK, 4) +
    path('M104 46 Q86 56 92 76 L82 92 H112 L114 78 L130 62Z', MID, INK, 4) +
    path('M160 56 Q188 56 184 76 L194 92 H164 L162 80 L148 70Z', MID, INK, 4) +
    path('M122 34 Q132 16 156 22 Q180 28 178 52 L170 72 Q156 84 136 76 Q118 64 122 34Z', MID, INK, 4) +
    path('M134 34 Q112 34 108 18 Q106 4 122 6 Q114 12 120 20 Q128 26 144 24Z M162 24 Q176 6 192 12 Q200 26 188 38 Q190 24 182 20 Q174 20 170 34Z', PAPER, INK, 3) +
    line('M136 40 L152 48 M174 40 L162 48', 4.5) + path('M139 46 L150 50 L141 53Z M171 46 L161 50 L169 53Z', PAPER, INK, 1.5) +
    path('M140 60 Q156 52 170 60 Q166 78 154 78 Q142 76 140 60Z') + path('M143 60 L147 69 L151 59Z M159 59 L163 69 L167 60Z M148 75 L151 68 L154 76Z M156 76 L159 68 L162 74Z', PAPER) +
    line('M32 54 L42 64 M50 44 L58 58 M72 42 L78 54 M40 72 L50 76 M66 60 L76 66 M96 62 L104 66', 2.5) +
    path('M84 92 L86 97 L90 92 L94 97 L98 92 L102 97 L106 92Z M168 92 L171 97 L175 92 L179 97 L183 92 L187 97 L191 92Z', INK)
}

// ---------------------------------------------------------------- furniture (horizontal drawings)
const boards = (x, y, w, h, count) => Array.from({ length: count - 1 }, (_, i) => line(`M${n(x)} ${n(y + h / count * (i + 1))} H${n(x + w)}`, 1.6)).join('')
const slab = (w, h, inset = 5, fill = PAPER) => rect(inset, inset, w - inset * 2, h - inset * 2, fill, INK, 6, 8)
const books = (x, y, w, h, seed) => {
  const r = rnd(seed); let out = ''
  for (let at = x; at < x + w - 6;) {
    const bw = 6 + r() * 8, bh = h * (.65 + r() * .35), fill = r() < .45 ? INK : r() < .6 ? MID : PAPER
    out += rect(at, y + h - bh, Math.min(bw, x + w - at), bh, fill, INK, 2, 1); at += bw + 2
  }
  return out
}
const FURNITURE = {
  Table: (w, h) => slab(w, h, 8) + boards(8, 8, w - 16, h - 16, 4) + [[16, 16], [w - 16, 16], [16, h - 16], [w - 16, h - 16]].map(([x, y]) => dot(x, y, 5)).join('') +
    dot(w * .3, h * .5, h * .12, PAPER, INK, 4) + line(`M${w * .55} ${h * .35} L${w * .75} ${h * .65}`, 6),
  Bookcase: (w, h) => slab(w, h) + books(12, 14, w - 24, h - 26, 7) + line(`M10 ${h - 11} H${w - 10}`, 5),
  Cupboard: (w, h) => slab(w, h) + line(`M${w / 2} 10 V${h - 10}`, 4) + [.25, .75].map(k => rect(w * k - w * .18, 16, w * .36, h - 32, 'none', INK, 2.5, 4)).join('') + dot(w / 2 - 9, h / 2, 4) + dot(w / 2 + 9, h / 2, 4),
  Fireplace: (w, h) => slab(w, h, 5, MID) + rect(w * .18, h * .25, w * .64, h * .6, INK, INK, 3, 14) +
    [.34, .46, .58, .68].map((k, i) => path(`M${w * k - 12} ${h * .8} Q${w * k - 14} ${h * .55} ${w * k} ${h * (i % 2 ? .3 : .42)} Q${w * k - 2} ${h * .58} ${w * k + 12} ${h * .62} Q${w * k + 14} ${h * .76} ${w * k + 6} ${h * .8}Z`, PAPER)).join(''),
  Rack: (w, h) => slab(w, h, 8) + [.16, .84].map(k => rect(w * k - 12, 4, 24, h - 8, MID, INK, 5, 10) + [.2, .4, .6, .8].map(j => dot(w * k, h * j, 4)).join('')).join('') +
    mirror(line(`M${w * .22} ${h * .35} L${w * .44} ${h * .45} M${w * .22} ${h * .65} L${w * .44} ${h * .55}`, 4), w) + rect(w * .42, h * .3, w * .16, h * .4, 'none', INK, 3),
  WeaponsRack: (w, h) => rect(4, h * .62, w - 8, h * .16, MID) + rect(4, h * .2, w - 8, h * .1, MID) +
    line(`M${w * .12} 6 V${h - 6}`, 5) + path(`M${w * .12} 8 Q${w * .2} 14 ${w * .19} 40 L${w * .12} 34Z`) +
    line(`M${w * .34} 8 V${h - 8}`, 7) + line(`M${w * .29} ${h * .72} H${w * .39}`, 5) +
    line(`M${w * .55} 6 V${h - 6}`, 5) + path(`M${w * .55} 4 L${w * .59} 20 L${w * .55} 30 L${w * .51} 20Z`) +
    dot(w * .78, h * .5, h * .28, PAPER, INK, 6) + dot(w * .78, h * .5, h * .08),
  Tomb: (w, h) => slab(w, h, 5, MID) + rect(w * .08, h * .14, w * .84, h * .72, PAPER, INK, 4, 20) +
    dot(w * .22, h * .5, h * .14, INK) + path(`M${w * .32} ${h * .36} L${w * .82} ${h * .42} V${h * .58} L${w * .32} ${h * .64}Z`) + line(`M${w * .42} ${h * .5} H${w * .76} M${w * .7} ${h * .34} V${h * .66}`, 4, PAPER),
  Gravestone: (w, h) => slab(w, h, 4, MID) + path(`M14 14 H${w - 34} Q${w - 8} ${h / 2} ${w - 34} ${h - 14} H14Z`, PAPER, INK, 4) +
    line(`M${w * .3} ${h / 2} H${w * .72} M${w * .6} ${h * .32} V${h * .68}`, 6),
  AlchemistsBench: (w, h) => slab(w, h, 8) + boards(8, 8, w - 16, h - 16, 5) +
    path(`M${w * .18} ${h * .72} L${w * .24} ${h * .4} V${h * .22} H${w * .3} V${h * .4} L${w * .36} ${h * .72}Z`, PAPER, INK, 4) + path(`M${w * .2} ${h * .62} H${w * .34} L${w * .36} ${h * .72} H${w * .18}Z`) +
    dot(w * .55, h * .5, h * .18, PAPER, INK, 4) + dot(w * .55, h * .5, h * .07) + rect(w * .68, h * .28, w * .2, h * .44) + line(`M${w * .71} ${h * .4} H${w * .85} M${w * .71} ${h * .52} H${w * .85} M${w * .71} ${h * .62} H${w * .8}`, 2),
  SorcerersTable: (w, h) => slab(w, h, 8) + path(`M14 14 H${w - 14} V${h - 14} H14Z`, 'none', MID, 3, 'stroke-dasharray="10 8"') +
    path(`M${w * .28} ${h * .3} Q${w * .4} ${h * .2} ${w * .5} ${h * .32} Q${w * .6} ${h * .2} ${w * .72} ${h * .3} V${h * .72} Q${w * .6} ${h * .62} ${w * .5} ${h * .74} Q${w * .4} ${h * .62} ${w * .28} ${h * .72}Z`, PAPER, INK, 4) +
    line(`M${w * .5} ${h * .32} V${h * .74}`, 3) + dot(w * .16, h * .3, h * .09) + dot(w * .84, h * .68, h * .11, MID, INK, 4)
}

// ---------------------------------------------------------------- the rest
const rubble = (w, h, seed) => {
  const r = rnd(seed); let out = rect(2, 2, w - 4, h - 4, INK, INK, 3, 4)
  for (let y = 12; y < h - 6; y += 25) {
    for (let x = 12; x < w - 6; x += 25) {
      const p = Array.from({ length: 6 }, (_, i) => { const a = i * Math.PI / 3 + r() * .5, s = 9 + r() * 7; return `${n(x + r() * 8 + Math.cos(a) * s)} ${n(y + r() * 8 + Math.sin(a) * s)}` })
      out += path(`M${p.join('L')}Z`, r() < .3 ? MID : PAPER, INK, 2.5)
    }
  }
  return out
}
const chest = (w, h) => rect(w * .1, h * .22, w * .8, h * .62, MID, INK, 5, 6) + path(`M${w * .1} ${h * .46} Q${w * .1} ${h * .14} ${w * .5} ${h * .14} Q${w * .9} ${h * .14} ${w * .9} ${h * .46}Z`, PAPER, INK, 5) +
  line(`M${w * .28} ${h * .18} V${h * .84} M${w * .72} ${h * .18} V${h * .84}`, 5) + rect(w * .4, h * .42, w * .2, h * .18, PAPER, INK, 4) + dot(w * .5, h * .51, 3)
/** the throne seen from the front, drawn in a 100 x 100 box */
const throne = skull => path('M24 88 V26 L36 8 L50 20 L64 8 L76 26 V88Z', PAPER, INK, 6) + rect(14, 56, 16, 36, MID) + rect(70, 56, 16, 36, MID) + rect(30, 60, 40, 22, INK) +
  (skull ? `<g transform="translate(32 20) scale(.36)">${skullHead}</g>` : dot(50, 40, 9))
const scaled = (w, h, body) => `<g transform="translate(${n((w - Math.min(w, h)) / 2)} ${n((h - Math.min(w, h)) / 2)}) scale(${n(Math.min(w, h) / 100 * 10) / 10})">${body}</g>`
const trapGround = body => path('M50 4 L96 50 L50 96 L4 50Z', PAPER, INK, 5) + body
const spiral = Array.from({ length: 90 }, (_, i) => { const a = i / 5, r = 2 + i * .34; return `${i ? 'L' : 'M'}${n(50 + Math.cos(a) * r)} ${n(50 + Math.sin(a) * r * .8)}` }).join('')
const burst = (points, out, inner) => 'M' + Array.from({ length: points * 2 }, (_, i) => { const a = i * Math.PI / points, r = i % 2 ? inner : out; return `${n(50 + Math.cos(a) * r)} ${n(50 + Math.sin(a) * r)}` }).join('L') + 'Z'
const tunnel = letter => dot(50, 50, 46, MID, INK, 5) + dot(50, 50, 32, INK) + text(50, 63, letter, 38, PAPER)
const teleport = letter => dot(50, 50, 45, PAPER, INK, 5) + line(burst(8, 38, 24), 2.5, MID) + text(50, 65, letter, 44)

/** symbols drawn in a 100 x 100 box, centred in whatever size the picture has */
const SYMBOLS = {
  PitTrap: rect(8, 8, 84, 84, MID, INK, 6) + rect(24, 24, 60, 60, INK) + line('M8 8 L24 24 M92 8 L84 24 M8 92 L24 84', 4),
  DeepPitTrap: [46, 36, 26, 16].map((r, i) => dot(50, 50, r, i % 2 ? MID : PAPER, INK, 4)).join('') + dot(50, 50, 9),
  SpearTrap: trapGround(line('M26 74 L68 32', 7) + path('M84 16 L76 42 L70 30 L58 24Z') + line('M24 66 L34 76 M32 58 L42 68', 4)),
  FallingRock: rubble(100, 100, 11) + path('M50 8 L68 38 H56 V58 H44 V38 H32Z', PAPER, INK, 5),
  SwingingAxe: line('M50 6 V70', 7) + path('M50 42 Q14 34 8 74 Q30 62 50 72Z') + path('M50 42 Q86 34 92 74 Q70 62 50 72Z') + dot(50, 10, 7),
  SwingingBladeTrap: trapGround(path('M16 48 Q50 92 84 48 Q50 68 16 48Z') + line('M50 18 V58', 5) + dot(50, 18, 6)),
  FireburstTrap: path(burst(9, 48, 26), MID, INK, 4) + path('M50 18 Q74 46 68 66 Q62 82 50 82 Q34 82 32 64 Q34 50 42 46 Q40 58 48 58 Q58 44 50 18Z'),
  HurricaneTrap: line('M8 18 H92 M18 34 H84 M28 50 H76 M38 64 H66 M46 78 H60 M52 90 H54', 8),
  WanderingMonsterTrap: rect(6, 6, 88, 88, PAPER, INK, 6, 12) + text(50, 74, '?', 70),
  TeleportTrapA: teleport('A'),
  TeleportTrapB: teleport('B'),
  IceTunnelA: tunnel('A'),
  IceTunnelB: tunnel('B'),
  IceTunnelC: tunnel('C'),
  TrapDoor: rect(10, 10, 80, 80, PAPER, INK, 6) + line('M36 12 V88 M64 12 V88 M12 26 H88 M12 74 H88', 4) + dot(50, 50, 10, PAPER, INK, 5),
  Throne: throne(false),
  OgreThrone: throne(true),
  TreasureChest: chest(100, 100),
  MagicCircle: dot(50, 50, 47, PAPER, INK, 4) + dot(50, 50, 36, 'none', MID, 3) + line('M50 14 L71 79 L16 39 H84 L29 79Z', 3) + dot(50, 50, 6),
  Portcullis: rect(2, 30, 96, 40, PAPER, INK, 6) + line('M16 30 V70 M33 30 V70 M50 30 V70 M67 30 V70 M84 30 V70 M2 50 H98', 6),
  Mirror: `<ellipse cx="50" cy="50" rx="47" ry="30" fill="${PAPER}" stroke="${INK}" stroke-width="7"/><ellipse cx="50" cy="50" rx="34" ry="18" fill="${MID}"/>` + line('M32 52 L46 40 M42 60 L62 42', 4, PAPER),
  LetterX: line('M20 16 L80 84 M80 16 L20 84', 14),
  Arrow: path('M34 8 H66 V46 H92 L50 94 L8 46 H34Z', PAPER, INK, 7),
  Stalactite: path('M22 6 L48 40 L40 44 L72 66 L66 70 L90 96 L52 74 L58 68 L26 50 L34 44 L8 12Z')
}

// room tiles: a light floor ruled in squares, with what lies on it
const floor = (w, h, tint = '#e6dbc0') => {
  let out = rect(2, 2, w - 4, h - 4, tint, INK, 6, 4)
  for (let x = 68; x < w - 8; x += 68) out += line(`M${x} 6 V${h - 6}`, 1, MID)
  for (let y = 68; y < h - 8; y += 68) out += line(`M6 ${y} H${w - 6}`, 1, MID)
  return out
}
const speckle = (w, h, count, seed, size = 3) => { const r = rnd(seed); return Array.from({ length: count }, () => dot(8 + r() * (w - 16), 8 + r() * (h - 16), 1 + r() * size, r() < .5 ? INK : MID)).join('') }
const cracks = (w, h, count, seed) => {
  const r = rnd(seed)
  return Array.from({ length: count }, () => { let x = r() * w, y = r() * h; return line('M' + Array.from({ length: 5 }, () => { x += r() * 44 - 22; y += r() * 44 - 22; return `${n(Math.min(Math.max(x, 8), w - 8))} ${n(Math.min(Math.max(y, 8), h - 8))}` }).join('L'), 2.5) }).join('')
}
const jagged = (cx, cy, rx, ry, seed, fill = INK) => { const r = rnd(seed); return path('M' + Array.from({ length: 24 }, (_, i) => { const a = i / 24 * 2 * Math.PI, k = .75 + r() * .35; return `${n(cx + Math.cos(a) * rx * k)} ${n(cy + Math.sin(a) * ry * k)}` }).join('L') + 'Z', fill, MID, 4) }
const waves = (w, h) => Array.from({ length: Math.floor(h / 26) }, (_, i) => line(`M10 ${18 + i * 26} q${(w - 20) / 8} -12 ${(w - 20) / 4} 0 t${(w - 20) / 4} 0 t${(w - 20) / 4} 0 t${(w - 20) / 4} 0`, 3.5)).join('')
const TILES = {
  BattleRoom: (w, h) => floor(w, h) + speckle(w, h, 30, 3) + cracks(w, h, 4, 5) + line(`M${w * .3} ${h * .3} L${w * .7} ${h * .7} M${w * .7} ${h * .3} L${w * .3} ${h * .7}`, 8),
  BottomlessChasm: (w, h) => floor(w, h) + jagged(w / 2, h / 2, w * .34, h * .52, 9),
  CageRoom: (w, h) => floor(w, h) + rect(w * .22, h * .22, w * .56, h * .56, 'none', INK, 10) + Array.from({ length: 6 }, (_, i) => line(`M${w * (.3 + i * .08)} ${h * .22} V${h * .78}`, 3)).join(''),
  CarpetRoom: (w, h) => floor(w, h) + rect(w * .1, h * .1, w * .8, h * .8, MID, INK, 6, 16) + rect(w * .18, h * .18, w * .64, h * .64, PAPER) + path(`M${w / 2} ${h * .24} L${w * .76} ${h / 2} L${w / 2} ${h * .76} L${w * .24} ${h / 2}Z`, MID, INK, 5) + dot(w / 2, h / 2, w * .07),
  ChaosRoom: (w, h) => floor(w, h) + cracks(w, h, 10, 21) + scaled(w, h, `<g transform="translate(20 20) scale(.6)">${line(burst(8, 48, 14), 4)}${dot(50, 50, 10)}</g>`),
  FrozenCryptRoom: (w, h) => floor(w, h, '#e4e9ee') + cracks(w, h, 8, 13) + line(`M8 ${h * .45} Q${w / 2} ${h * .4} ${w - 8} ${h * .47} M8 ${h * .55} Q${w / 2} ${h * .6} ${w - 8} ${h * .53}`, 5),
  IceCaveEntrance: (w, h) => floor(w, h, '#e4e9ee') + jagged(w * .5, h * .28, w * .3, h * .2, 4, MID) + jagged(w * .5, h * .3, w * .2, h * .13, 6) + speckle(w, h, 40, 8),
  IceGremlinTreasureRoom: (w, h) => floor(w, h, '#e4e9ee') + [[.3, .84], [.52, .9], [.72, .82]].map(([x, y]) => `<g transform="translate(${n(w * x - 26)} ${n(h * y - 30)}) scale(.52)">${chest(100, 100)}</g>`).join('') + speckle(w, h, 25, 17, 5),
  IceLedge: (w, h) => floor(w, h, '#e4e9ee') + jagged(w * .5, h * .5, w * .24, h * .46, 31),
  IceVault2x3: (w, h) => floor(w, h, '#d9e2ea') + speckle(w, h, 90, 41, 2),
  IceVault3x4: (w, h) => floor(w, h, '#d9e2ea') + speckle(w, h, 180, 43, 2),
  IceSlide: (w, h) => rect(4, 4, w - 8, h - 8, '#e4e9ee', INK, 5, 30) + line(`M${w / 2 - 12} 26 q18 ${h / 6} 0 ${h / 3} t0 ${h / 3}`, 3, MID) + path(`M${w / 2 - 18} ${h - 60} H${w / 2 + 18} L${w / 2} ${h - 24}Z`),
  IcyRiver1x3: (w, h) => rect(2, 2, w - 4, h - 4, '#d9e2ea', INK, 4) + waves(w, h),
  IcyRiver1x8: (w, h) => rect(2, 2, w - 4, h - 4, '#d9e2ea', INK, 4) + waves(w, h),
  InnerSanctum: (w, h) => floor(w, h) + rect(w * .16, h * .14, w * .68, h * .3, MID, INK, 6) + path(`M${w * .16} ${h * .14} L${w * .84} ${h * .44} M${w * .84} ${h * .14} L${w * .16} ${h * .44}`, 'none', INK, 3) + scaled(w, h * 1.4, `<g transform="translate(26 40) scale(.48)">${line(burst(6, 48, 20), 5)}</g>`),
  LivingFogRoom: (w, h) => floor(w, h) + [0, 1, 2, 3, 4].map(i => line(`M${w * .1} ${h * (.18 + i * .16)} c${w * .2} -${h * .14} ${w * .25} ${h * .12} ${w * .45} 0 s${w * .25} -${h * .06} ${w * .35} ${h * .02}`, 4, MID)).join(''),
  PitRoom: (w, h) => floor(w, h) + jagged(w * .5, h * .14, w * .18, h * .2, 51) + jagged(w * .5, h * .86, w * .18, h * .2, 53),
  Quicksand: (w, h) => floor(w, h) + rect(8, h * .3, w - 16, h * .4, '#d9c99a', INK, 3, 24) + speckle(w, h, 60, 61, 2) + line(`M${w * .3} ${h * .5} a20 10 0 1 0 40 0 a20 10 0 1 0 -40 0`, 3),
  ScepterRoom: (w, h) => floor(w, h, '#e4e9ee') + speckle(w * .3, h * .3, 20, 71) + line(`M${w * .72} ${h * .72} L${w * .86} ${h * .86}`, 8) + dot(w * .69, h * .69, 14, PAPER, INK, 6),
  SeatOfPower: (w, h) => floor(w, h) + scaled(w, h, `<g transform="translate(10 8) scale(.8)">${throne(true)}</g>`) + cracks(w, h, 6, 77),
  SlipperyIce1x1: (w, h) => rect(3, 3, w - 6, h - 6, '#e4e9ee', INK, 3) + cracks(w, h, 3, 81),
  SlipperyIce2x1: (w, h) => rect(3, 3, w - 6, h - 6, '#e4e9ee', INK, 3) + cracks(w, h, 5, 82),
  SlipperyIce2x3: (w, h) => rect(3, 3, w - 6, h - 6, '#e4e9ee', INK, 3) + cracks(w, h, 12, 83),
  SlipperyIce3x1: (w, h) => rect(3, 3, w - 6, h - 6, '#e4e9ee', INK, 3) + cracks(w, h, 7, 84),
  SunEyeRoom: (w, h) => floor(w, h) + scaled(w, h, `<g transform="translate(8 8) scale(.84)">${line(burst(16, 48, 30), 2.5)}${dot(50, 50, 26, PAPER, INK, 3)}${path('M28 50 Q50 30 72 50 Q50 70 28 50Z')}${dot(50, 50, 6, PAPER)}</g>`),
  Surface: (w, h) => floor(w, h, '#dde0c2') + Array.from({ length: 14 }, (_, i) => { const r = rnd(91 + i); return dot(20 + r() * (w - 40), 20 + r() * (h - 40), 10 + r() * 14, MID, INK, 3) }).join('') + speckle(w, h, 60, 97),
  SpiralStairs: (w, h) => stairwell(w / 2, h / 2, Math.min(w, h) / 2 - 4, [PAPER, MID, INK]),
  Stairway: (w, h) => rect(3, 3, w - 6, h - 6, INK) + [0, 1, 2, 3, 4].map(i => rect(14 + i * 14, 14 + i * 14, w - 28 - i * 14, h - 28 - i * 14, i % 2 ? MID : PAPER, INK, 4)).join('')
}

// doors, drawn horizontal: a brass-bound leaf between two posts
const posts = (w, h) => [4, w - 22].map(x => rect(x, h * .08, 18, h * .84, INK)).join('')
const DOORS = {
  Door: (w, h) => posts(w, h) + rect(18, h * .26, w - 36, h * .48, MID) + line(`M${w / 2} ${h * .26} V${h * .74} M${w * .3} ${h * .26} V${h * .74} M${w * .7} ${h * .26} V${h * .74}`, 2.5) + dot(w * .42, h / 2, 5, PAPER, INK, 3) + dot(w * .58, h / 2, 5, PAPER, INK, 3),
  OpenDoor: (w, h) => posts(w, h) + path(`M20 ${h * .5} L${w * .42} 6 L${w * .5} 16 L32 ${h * .72}Z`, MID, INK, 4) + path(`M${w - 20} ${h * .5} L${w * .58} 6 L${w * .5} 16 L${w - 32} ${h * .72}Z`, MID, INK, 4),
  SecretDoor: (w, h) => rect(6, h * .28, w - 12, h * .44, PAPER, INK, 4) + line(`M16 ${h * .5} H${w - 16}`, 4, MID) + text(w / 2, h * .66, 'S', h * .52),
  StoneDoor: (w, h) => posts(w, h) + rect(18, h * .2, w - 36, h * .6, MID) + line(`M18 ${h / 2} H${w - 18} M${w * .42} ${h * .2} V${h / 2} M${w * .62} ${h / 2} V${h * .8}`, 2.5),
  LockedDoor: (w, h) => posts(w, h) + rect(18, h * .2, w - 36, h * .6, MID) + dot(w / 2, h * .42, h * .15, PAPER, INK, 3) + path(`M${w / 2} ${h * .42} L${w / 2 + h * .12} ${h * .76} H${w / 2 - h * .12}Z`),
  PortcullisDoor: (w, h) => posts(w, h) + line(`M18 ${h * .32} H${w - 18} M18 ${h * .68} H${w - 18}`, 3) + line([.34, .42, .5, .58, .66].map(x => `M${n(w * x)} ${n(h * .12)} V${n(h * .88)}`).join(' '), 4),
  SecretDoorAlternate: (w, h) => rect(6, h * .3, w - 12, h * .4, PAPER, INK, 4) + speckle(w, h, 20, 99, 2) + text(w / 2, h * .62, 'S', h * .42)
}

// ---------------------------------------------------------------- every picture of the classic set
function pngSize (file) {
  const b = fs.readFileSync(file)
  return [b.readUInt32BE(16), b.readUInt32BE(20)]
}
function draw (name, w, h) {
  if (FACES[name]) return `<g transform="translate(${n((w - Math.min(w, h)) / 2)} ${n((h - Math.min(w, h)) / 2)}) scale(${Math.min(w, h) / 100})">${frame(FACES[name])}</g>`
  if (BEASTS[name]) return `<g transform="scale(${w / 200} ${h / 100})">${rect(3, 3, 194, 94, PAPER, INK, 5, 30)}<g transform="translate(9 5) scale(.91)">${BEASTS[name]}</g></g>`
  if (SYMBOLS[name]) return scaled(w, h, SYMBOLS[name])
  if (TILES[name]) return TILES[name](w, h)
  if (name.startsWith('SingleBlocked')) return rubble(w, h, 5)
  const pair = name.match(/^(.*)_(horizontal|vertical)$/)
  if (!pair) return null
  const [, base, way] = pair
  const [lw, lh] = way === 'vertical' ? [h, w] : [w, h]
  const body = base === 'DoubleBlockedSquare' ? rubble(lw, lh, 7) : (FURNITURE[base] ?? DOORS[base])?.(lw, lh)
  if (!body) return null
  return way === 'vertical' ? `<g transform="translate(${w} 0) rotate(90)">${body}</g>` : body
}

const missing = []
let count = 0
for (const dir of ['img', 'heroes']) {
  fs.mkdirSync(OUT + dir, { recursive: true })
  for (const file of fs.readdirSync(CLASSIC + dir).filter(f => f.endsWith('.png'))) {
    const name = file.slice(0, -4)
    // twice the classic pixels: room to draw, same proportions
    const [w, h] = pngSize(`${CLASSIC}${dir}/${file}`).map(v => v * 2)
    const body = draw(name, w, h)
    if (!body) { missing.push(name); continue }
    fs.writeFileSync(`${OUT}${dir}/${name}.svg`, svg(w, h, body))
    count++
  }
}
if (missing.length) throw new Error(`no drawing for: ${missing.join(' ')}`)

// ---------------------------------------------------------------- board, sigil, wallpaper
const rooms = JSON.parse(fs.readFileSync(new URL('../../src/game/board.json', import.meta.url)))
function board () {
  const [W, H] = [1563, 1146]
  const [ROWS, COLS] = [19, 26]
  const [cw, ch] = [W / COLS, H / ROWS]
  // board.json lists the squares of every room; what is in none is corridor
  const of = {}
  for (const [id, room] of Object.entries(rooms.rooms)) for (const at of room.cells) of[at] = id
  const roomAt = (r, c) => r < 0 || c < 0 || r >= ROWS || c >= COLS ? null : of[`${r + 1}-${c + 1}`] ?? '.'
  const ids = Object.keys(rooms.rooms)
  // night colours, one hue after another so neighbours differ
  const hues = [268, 190, 14, 140, 44, 224, 330, 96]
  const patterns = [
    (x, y) => line(`M${n(x + cw / 2)} ${n(y + 8)} L${n(x + cw - 8)} ${n(y + ch / 2)} L${n(x + cw / 2)} ${n(y + ch - 8)} L${n(x + 8)} ${n(y + ch / 2)}Z`, 1.5, '#0006'),
    (x, y, r, c) => line((r + c) % 2 ? `M${n(x + 8)} ${n(y + ch * .35)} H${n(x + cw - 8)} M${n(x + 8)} ${n(y + ch * .65)} H${n(x + cw - 8)}` : `M${n(x + cw * .35)} ${n(y + 8)} V${n(y + ch - 8)} M${n(x + cw * .65)} ${n(y + 8)} V${n(y + ch - 8)}`, 2, '#0006'),
    (x, y) => dot(x + cw / 2, y + ch / 2, cw * .28, 'none', '#0006', 2),
    (x, y) => line(`M${n(x + 6)} ${n(y + 6)} L${n(x + cw - 6)} ${n(y + ch - 6)}`, 1.5, '#0005')
  ]
  const r = rnd(2024)
  let out = `<rect width="${W}" height="${H}" fill="#14111b"/>`
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const id = roomAt(y, x)
      const i = ids.indexOf(id)
      const light = n(r() * 5)
      const fill = id === '.' ? `hsl(250 9% ${27 + light}%)` : `hsl(${hues[i % hues.length]} ${i % 3 ? 30 : 22}% ${23 + light + (i % 2) * 5}%)`
      out += `<rect x="${n(x * cw + 2)}" y="${n(y * ch + 2)}" width="${n(cw - 4)}" height="${n(ch - 4)}" rx="${id === '.' ? 9 : 3}" fill="${fill}"/>`
      if (id !== '.') out += patterns[i % patterns.length](x * cw, y * ch, y, x)
      else if (r() < .08) out += line(`M${n(x * cw + 12 + r() * 20)} ${n(y * ch + 12)} l${n(r() * 14)} ${n(8 + r() * 12)} l${n(r() * 12 - 6)} ${n(r() * 14)}`, 1.5, '#0008')
    }
  }
  // brass walls around every room
  let walls = ''
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const id = roomAt(y, x)
      if (roomAt(y, x + 1) !== null && roomAt(y, x + 1) !== id) walls += `M${n((x + 1) * cw)} ${n(y * ch)}v${n(ch)}`
      if (roomAt(y + 1, x) !== null && roomAt(y + 1, x) !== id) walls += `M${n(x * cw)} ${n((y + 1) * ch)}h${n(cw)}`
    }
  }
  out += line(walls, 8, '#0c0a12') + line(walls, 3, '#c9a24a')
  return svg(W, H, out, ' preserveAspectRatio="none"')
}
/** the MorcarQuest emblem: a hooded sorcerer reading, lit from below by the pages of his book */
const GOLD = '#e0bd66', ROBE = '#7a3f9e', SHADE = '#4b2566', FLESH = '#e8b796', GLOW = '#fff0a8'
const sorcerer =
  // staff with its orb, behind the shoulder
  line('M83 92 L86 24', 4.5, '#8a5a3a') + dot(86.5, 17, 7.5, '#63d8c8', INK, 2.5) + dot(84, 14.5, 2, PAPER) +
  // robe and hood
  path('M10 98 Q14 62 32 52 L68 52 Q86 62 90 98Z', ROBE, INK, 3) +
  path('M24 56 Q18 24 40 12 Q48 3 62 2 Q55 8 58 12 Q80 24 76 56 Q64 66 50 66 Q36 66 24 56Z', ROBE, INK, 3) +
  path('M32 50 Q28 24 50 19 Q72 24 68 50 Q60 62 50 62 Q40 62 32 50Z', SHADE, INK, 2) +
  // face in the shadow of the hood: eyes on the page
  path('M37 34 Q50 28 63 34 L61 50 Q50 58 39 50Z', FLESH, INK, 2) +
  mirror(line('M39 36 L47 39', 3) + line('M41 42 H46', 2.6) + line('M39 35 L35 33', 2, PAPER)) +
  line('M50 39 L48 47 L52 47', 1.8) +
  // beard and moustache falling behind the book
  path('M38 47 Q44 51 50 49 Q56 51 62 47 Q68 66 58 72 L54 66 L50 78 L46 66 L42 72 Q32 66 38 47Z', PAPER, INK, 2.5) +
  line('M41 53 Q46 50 50 52 Q54 50 59 53', 2.5, MID) +
  // the open book
  path('M12 66 Q32 60 50 70 Q68 60 88 66 L86 90 Q68 84 50 94 Q32 84 14 90Z', '#a22633', INK, 3) +
  path('M17 68 Q34 63 49 73 V88 Q34 80 18 85Z', GLOW, INK, 1.8) + path('M83 68 Q66 63 51 73 V88 Q66 80 82 85Z', GLOW, INK, 1.8) +
  mirror(line('M23 72 Q34 70 44 76 M23 77 Q34 75 44 81', 1.8, '#8a5a3a')) +
  // hands holding it
  mirror(path('M8 80 Q14 72 20 80 L20 90 Q14 96 9 90Z', FLESH, INK, 2.2) + line('M13 82 H19 M13 87 H19', 1.3))

const emblem = dot(50, 50, 49, GOLD, INK, 2) + dot(50, 50, 43, '#1d1530', INK, 2) +
  `<g transform="translate(13 12) scale(.74)">${sorcerer}</g>`
fs.mkdirSync(OUT + 'ui', { recursive: true })
fs.writeFileSync(OUT + 'ui/board.svg', board())
fs.writeFileSync(OUT + 'ui/logo.svg', svg(100, 100, emblem))
// the tab icon is tiny: no ring, the sorcerer as big as it gets
fs.writeFileSync(OUT + 'ui/favicon.svg', svg(100, 100, dot(50, 50, 49, '#1d1530', GOLD, 3) + `<g transform="translate(4 3) scale(.92)">${sorcerer}</g>`))
const stars = rnd(7)
fs.writeFileSync(OUT + 'ui/wallpaper.svg', svg(1600, 600, '<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#120e1e"/><stop offset="1" stop-color="#33244a"/></linearGradient></defs><rect width="1600" height="600" fill="url(#s)"/>' +
  Array.from({ length: 140 }, () => dot(stars() * 1600, stars() * 420, .6 + stars() * 1.6, '#e8dcb4')).join('') +
  [['#261b38', 330], ['#1c1429', 420], ['#110c1a', 500]].map(([fill, base], i) => { const r = rnd(100 + i); let d = `M0 600 V${base}`; for (let x = 0; x <= 1600; x += 80) d += ` L${x} ${n(base - r() * 110)}`; return path(d + ' V600Z', fill) }).join(''),
' preserveAspectRatio="xMidYMid slice"'))
console.log(`${count} pictures, board, logo, favicon, wallpaper`)
