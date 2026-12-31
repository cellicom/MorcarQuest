/* which set of pictures is on the table, and what colour each kind of piece takes */
import { sectionOf, type Def } from './game/catalog.ts'
import { useStore } from './store.ts'

export const SETS = ['heroquest', 'morcar', 'pixel'] as const
export type ArtSet = typeof SETS[number]

/** the folder of each set in public/theme/: img/, heroes/, sounds/ and ui/ (board, logo, favicon, wallpaper) */
const FOLDERS: Record<ArtSet, string> = { heroquest: 'heroquest', morcar: 'morcarquest', pixel: 'pixelatedquest' }
export const themeDir = () => `theme/${FOLDERS[useStore().settings.art]}`

/** where the chosen set keeps a picture; anything else, such as the photo of a player, stays as it is */
export function art (src: string) {
  if (!/^((img|heroes)\/.+|board|logo|favicon)\.(png|svg)$/.test(src)) return src
  const set = useStore().settings.art
  const file = set === 'morcar' ? src.replace(/\.png$/, '.svg') : set === 'pixel' ? src.replace(/\.svg$/, '.png') : src
  return `${themeDir()}/${file.includes('/') ? file : `ui/${file}`}`
}

/** black becomes the colour, white stays white (see the filters in App.vue) */
export const TINTS = {
  hero: '#c4161c',
  furniture: '#7a4a1e',
  monster: '#1f7a2e',
  door: '#6f7175',
  trap: '#7b2fa0',
  npc: '#1560bd',
  block: '#3d4a5c',
  tile: '#0d7c86'
}
/** stairs have no tint: they stay black */
export type Kind = keyof typeof TINTS | 'stairs'

export function kindOf (def: Pick<Def, 'kind' | 'floor' | 'hazard' | 'img'>): Kind {
  if (def.img === 'Stairway.png' || def.img === 'SpiralStairs.png') return 'stairs'
  return sectionOf(def)
}

/** attributes of an <img>; a photo of a player is never coloured */
export const pic = (src: string, kind?: Kind) => ({
  src: art(src),
  'data-kind': kind ?? (src.startsWith('heroes/') ? (src.includes('Morcar') ? 'monster' : 'hero') : undefined)
})
