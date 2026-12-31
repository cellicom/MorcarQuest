// PixelatedQuest art: the MorcarQuest drawings coloured, shrunk to 8-bit sprites; the board is drawn from board.json.
// npm i --no-save playwright && node tools/pixel-art/gen.mjs   (writes public/theme/pixelatedquest/; run morcar-art first)
// PLAYWRIGHT=/path/to/playwright/index.mjs uses a copy installed elsewhere.
import fs from 'node:fs'
const { chromium } = await import(process.env.PLAYWRIGHT ?? 'playwright')

const THEMES = new URL('../../public/theme/', import.meta.url).pathname
const CLASSIC = THEMES + 'heroquest/'
const OUT = THEMES + 'pixelatedquest/'
/** sprite pixels for one classic pixel: about 45 to a square */
const SCALE = .75

const INK = '#14101c', WHITE = '#f4f4f4', SILVER = '#c2c3c7', STEEL = '#8b9bb4', SLATE = '#5a6988', NIGHT = '#3a4466'
const RED = '#e43b44', BLOOD = '#a22633', ORANGE = '#f77622', GOLD = '#feae34', YELLOW = '#fee761'
const LIME = '#63c74d', GREEN = '#3e8948', PINE = '#265c42', CYAN = '#2ce8f5', BLUE = '#0099db', NAVY = '#124e89'
const PLUM = '#68386c', PINK = '#b55088', TAN = '#b86f50', WOOD = '#733e39', BARK = '#3e2731', SKIN = '#e8b796', HIDE = '#c28569', SAND = '#ead4aa'
const PALETTE = [INK, WHITE, SILVER, STEEL, SLATE, NIGHT, RED, BLOOD, ORANGE, GOLD, YELLOW, LIME, GREEN, PINE, CYAN, BLUE, NAVY, PLUM, PINK, TAN, WOOD, BARK, SKIN, HIDE, SAND]

// the three colours of the Morcar drawings
const M_INK = '#221a2e', M_PAPER = '#efe5cc', M_MID = '#8d8298'

/** token colours, first match wins: [names, ground, rim, skin, mid, clothes] */
const TOKENS = [
  [/Barbarian/, SAND, RED, SKIN, TAN, RED],
  [/Dwarf_EU/, SAND, RED, SKIN, STEEL, BLOOD],
  [/Elf_EU/, SAND, RED, SKIN, GREEN, GREEN],
  [/Wizard_EU|Archmage/, SAND, RED, SKIN, BLUE, NAVY],
  [/Thief/, SAND, RED, SKIN, SLATE, PLUM],
  [/Prospector/, SAND, RED, SKIN, TAN, WOOD],
  [/YeOlde/, SILVER, PLUM, PINK, PLUM, INK],
  [/Npc|Millandriell|ElfFemale|Kelvinos$/, SAND, BLUE, SKIN, TAN, NAVY],
  [/Elven|Scout|Halberdier|Swordsman|Crossbowman/, SILVER, GREEN, SKIN, STEEL, PINE],
  [/Goblin/, SILVER, GREEN, SILVER, LIME, WOOD],
  [/Orc|Fimir/, SILVER, GREEN, SILVER, GREEN, BARK],
  [/Ogre/, SILVER, ORANGE, SAND, HIDE, WOOD],
  [/Skeleton|MagicSkull|WhiteSeer/, SILVER, STEEL, WHITE, SLATE, SLATE],
  [/Zombie/, SILVER, PINE, SILVER, PINE, BARK],
  [/Mummy/, SILVER, GOLD, SAND, TAN, TAN],
  [/Chaos|Necromancer|StormMaster|HighMage/, SILVER, BLOOD, SILVER, SLATE, BLOOD],
  [/Skaven|RatOgre/, SILVER, WOOD, PINK, TAN, BARK],
  [/Troll/, SILVER, PINE, SILVER, STEEL, PINE],
  [/Ice|Yeti|PolarWarbear/, NAVY, CYAN, WHITE, CYAN, BLUE]
]
/** other pieces, first match wins: [names, light, mid] */
const THINGS = [
  [/GiantWolf/, SILVER, SLATE], [/FrozenHorror/, WHITE, BLUE], [/Gargoyle/, SILVER, SLATE], [/Stair|Spiral/i, SILVER, SLATE],
  [/Door|Portcullis/i, TAN, WOOD], [/Trap|Pit|Spear|Block|Blade|Rock|Boulder|Falling/i, SILVER, SLATE],
  [/Ice|Frozen|Glacial|Snow|Icicle/i, WHITE, CYAN], [/Water|River|Lake/i, CYAN, BLUE], [/Fire|Lava|Flam/i, YELLOW, ORANGE],
  [/Surface|Grass/i, LIME, GREEN], [/Chaos|Sinestra|Mirror|Teleport|Magic|Darkness|Eye/i, PINK, PLUM],
  [/Tomb|Sarcophagus|Altar|Throne|Seat|Statue|Obelisk|Grave/i, SILVER, STEEL],
  [/./, SAND, TAN]
]

function colour (svg, name, folder) {
  const framed = svg.includes(`fill="${M_PAPER}" stroke="${M_INK}" stroke-width="5"`)
  const token = framed && (TOKENS.find(([re]) => re.test(name)) ?? [0, SILVER, BLOOD, SILVER, SLATE, BARK])
  if (token) {
    const [, ground, rim, skin, mid, clothes] = token
    // humans are drawn in paper, monsters in mid: so each takes its flesh from the right one
    // Morcar is already in colour, like the favicon: only the frame takes the token colours
    if (name.startsWith('YeOlde')) {
      return svg.replace(`fill="${M_PAPER}" stroke="${M_INK}" stroke-width="5"`, `fill="${ground}" stroke="${rim}" stroke-width="7"`)
        .replace(`stroke="${M_MID}" stroke-width="1.2"`, 'stroke="none" stroke-width="0"').replaceAll('#e0bd66', GOLD)
    }
    const human = folder === 'heroes' || /Npc|Elf|Elven|Scout|Halberdier|Swordsman|Crossbowman|Kelvinos|Archmage|Millandriell/.test(name)
    svg = svg
      .replace(`fill="${M_PAPER}" stroke="${M_INK}" stroke-width="5"`, `fill="${ground}" stroke="${rim}" stroke-width="7"`)
      .replace(`stroke="${M_MID}" stroke-width="1.2"`, 'stroke="none" stroke-width="0"')
      .replace(/(d="M24 96 Q26 76 50 76 Q74 76 76 96Z" fill=")#\w+/g, `$1${clothes}`)
    if (human) svg = svg.replaceAll(`fill="${M_PAPER}" stroke="${M_INK}" stroke-width="3.5"`, `fill="${skin}" stroke="${M_INK}" stroke-width="3.5"`)
    return svg.replaceAll(M_PAPER, /Skeleton|MagicSkull/.test(name) ? WHITE : human ? WHITE : skin).replaceAll(M_MID, mid).replaceAll(M_INK, INK)
  }
  const [, light, mid] = THINGS.find(([re]) => re.test(name))
  return svg.replaceAll(M_PAPER, light).replaceAll(M_MID, mid).replaceAll(M_INK, INK)
}

/** runs in the page: draw four times too big, then give each block the colour that matters most */
async function shrink ({ svg, w, h, palette, ink }) {
  const K = 4
  const img = new Image()
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace(/^<svg([^>]*?) width="[^"]*" height="[^"]*"/, `<svg$1 width="${w * K}" height="${h * K}"`))
  await img.decode()
  const big = Object.assign(document.createElement('canvas'), { width: w * K, height: h * K }).getContext('2d', { willReadFrequently: true })
  big.drawImage(img, 0, 0, w * K, h * K)
  const src = big.getImageData(0, 0, w * K, h * K).data
  const rgb = palette.map(c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)))
  const nearest = (r, g, b) => rgb.reduce((best, c, i) => {
    const d = 2 * (c[0] - r) ** 2 + 4 * (c[1] - g) ** 2 + 3 * (c[2] - b) ** 2
    return d < best[1] ? [i, d] : best
  }, [0, Infinity])[0]
  const small = Object.assign(document.createElement('canvas'), { width: w, height: h })
  const out = small.getContext('2d')
  const dark = palette.indexOf(ink)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const count = new Map()
      let opaque = 0
      for (let dy = 0; dy < K; dy++) {
        for (let dx = 0; dx < K; dx++) {
          const i = ((y * K + dy) * w * K + x * K + dx) * 4
          if (src[i + 3] < 128) continue
          opaque++
          const c = nearest(src[i], src[i + 1], src[i + 2])
          count.set(c, (count.get(c) ?? 0) + 1)
        }
      }
      if (opaque < K * K / 2) continue
      // thin lines would vanish in a vote: a third of the block is enough for the ink
      const c = (count.get(dark) ?? 0) >= opaque * .35 ? dark : [...count].filter(([c]) => c !== dark).sort((a, b) => b[1] - a[1])[0]?.[0] ?? dark
      out.fillStyle = palette[c]
      out.fillRect(x, y, 1, 1)
    }
  }
  return small.toDataURL('image/png')
}

/** runs in the page: the board, pixel by pixel, a floor of its own colour for every room */
function board ({ rooms, c, ink }) {
  const COLS = 26, ROWS = 19
  const canvas = Object.assign(document.createElement('canvas'), { width: COLS * c, height: ROWS * c })
  const g = canvas.getContext('2d')
  const box = (colour, x, y, w, h) => { g.fillStyle = colour; g.fillRect(x, y, w, h) }
  let seed = 2024
  const rnd = n => (seed = (seed * 48271) % 2147483647) % n
  const of = {}
  for (const [id, room] of Object.entries(rooms)) for (const at of room.cells) of[at] = id
  const roomAt = (r, col) => r < 0 || col < 0 || r >= ROWS || col >= COLS ? null : of[`${r + 1}-${col + 1}`] ?? '.'
  const ids = Object.keys(rooms)
  // [floor, bevel light, bevel shade]; all dark, so that the pieces stand out
  const floors = [['#68386c', '#8a4f8f', '#4a2850'], ['#124e89', '#1c6bb0', '#0d3a66'], ['#733e39', '#94524a', '#53292a'], ['#265c42', '#3e8948', '#193c3e'], ['#a22633', '#c4363f', '#731c28'], ['#3a4466', '#5a6988', '#262b44']]
  for (let r = 0; r < ROWS; r++) {
    for (let col = 0; col < COLS; col++) {
      const id = roomAt(r, col), x = col * c, y = r * c
      const [floor, light, shade] = id === '.' ? ['#8b9bb4', '#c2c3c7', '#5a6988'] : floors[ids.indexOf(id) % floors.length]
      box(floor, x, y, c, c)
      box(light, x + 1, y + 1, c - 2, 2)
      box(light, x + 1, y + 1, 2, c - 2)
      box(shade, x + 1, y + c - 3, c - 2, 2)
      box(shade, x + c - 3, y + 1, 2, c - 2)
      for (let i = 0; i < 9; i++) box(i % 2 ? light : shade, x + 4 + rnd(c - 10), y + 4 + rnd(c - 10), 2, 2)
    }
  }
  for (let r = 0; r < ROWS; r++) {
    for (let col = 0; col < COLS; col++) {
      const id = roomAt(r, col)
      const wall = (x, y, w, h) => { box(ink, x, y, w, h); box('#fee761', x + (w > h ? 0 : 2), y + (w > h ? 2 : 0), w > h ? w : 2, w > h ? 2 : h) }
      if (roomAt(r, col + 1) !== null && roomAt(r, col + 1) !== id) wall((col + 1) * c - 3, r * c, 6, c)
      if (roomAt(r + 1, col) !== null && roomAt(r + 1, col) !== id) wall(col * c, (r + 1) * c - 3, c, 6)
    }
  }
  return canvas.toDataURL('image/png')
}

const pngSize = file => { const b = fs.readFileSync(file); return [b.readUInt32BE(16), b.readUInt32BE(20)] }
const save = (file, url) => fs.writeFileSync(OUT + file, Buffer.from(url.split(',')[1], 'base64'))
const browser = await chromium.launch()
const page = await browser.newPage()
const draw = (svg, w, h) => page.evaluate(shrink, { svg, w, h, palette: PALETTE, ink: INK })
const morcar = file => fs.readFileSync(`${THEMES}morcarquest/${file}`, 'utf8')

let count = 0
for (const folder of ['img', 'heroes']) {
  fs.mkdirSync(OUT + folder, { recursive: true })
  for (const file of fs.readdirSync(CLASSIC + folder).filter(f => f.endsWith('.png'))) {
    const name = file.slice(0, -4)
    const [w, h] = pngSize(`${CLASSIC}${folder}/${file}`).map(v => Math.round(v * SCALE))
    save(`${folder}/${file}`, await draw(colour(morcar(`${folder}/${name}.svg`), name, folder), w, h))
    count++
  }
}

const { rooms } = JSON.parse(fs.readFileSync(new URL('../../src/game/board.json', import.meta.url)))
fs.mkdirSync(OUT + 'ui', { recursive: true })
save('ui/board.png', await page.evaluate(board, { rooms, c: 45, ink: INK }))
save('ui/logo.png', await draw(morcar('ui/logo.svg').replaceAll('#e0bd66', GOLD), 64, 64))
save('ui/favicon.png', await draw(morcar('ui/favicon.svg').replaceAll('#e0bd66', GOLD), 32, 32))
save('ui/wallpaper.png', await draw(morcar('ui/wallpaper.svg'), 320, 120))
await browser.close()
console.log(`${count} sprites, board, logo, favicon, wallpaper`)
