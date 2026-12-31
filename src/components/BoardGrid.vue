<template>
  <div ref="root" class="grid" @pointerdown="emit('down', point($event))" @pointermove="emit('move', point($event))"
       @pointerup="emit('up', point($event))" @pointerleave="emit('leave')">
    <img class="bg" :src="art('board.png')" alt="" draggable="false">
    <slot name="under" />
    <div v-for="p in pieces" :key="p.id" class="layer piece" :class="{ lifted: lifted === p.id }" :style="pieceBox(p)">
      <img v-bind="piecePic(p)" :alt="p.type" :style="pieceStyle(p)" draggable="false">
    </div>
    <img v-for="d in doors" :key="doorKey(d)" class="door" :class="[vertical(d) ? 'v' : 'h', { clickable: doorClickable?.(d), passed: d.secret && isOpen?.(d), lifted: lifted === doorKey(d) }]"
         :style="doorBox(d)" v-bind="pic(`img/${doorImg(d)}`, 'door')" :alt="d.secret ? 'secret door' : 'door'" draggable="false"
         @click="emit('door', d)" @pointerdown="keep($event, d)" @pointerup="keep($event, d)">
    <!-- what is being dragged, where it would land -->
    <div v-if="dragPiece" class="layer piece drag-ghost" :style="pieceBox(dragPiece)">
      <img v-bind="piecePic(dragPiece)" alt="" :style="pieceStyle(dragPiece)" draggable="false">
    </div>
    <img v-if="dragDoor" class="door drag-ghost" :class="vertical(dragDoor) ? 'v' : 'h'" :style="doorBox(dragDoor)" v-bind="pic(`img/${doorImg(dragDoor)}`, 'door')" alt="" draggable="false">
    <slot />
  </div>
</template>

<script setup lang="ts">
import { art, kindOf, pic } from '../art.ts'
import { ref } from 'vue'
import { COLS, cell, defOf, DOOR_IMG, doorKey, doorKind, rc, ROWS, sizeOf, type Cell, type Door, type Mission, type Piece } from '../game/mission.ts'
import { box } from '../ui.ts'

/** near: the pointer is close to the side shared with neighbor */
export type Point = { cell: Cell, neighbor: Cell, near: boolean }

const props = defineProps<{ mission: Mission, pieces: Piece[], doors: Door[], doorClickable?: (d: Door) => boolean, isOpen?: (d: Door) => boolean
  /** id of the piece or key of the door that has left its place */
  lifted?: string, dragPiece?: Piece, dragDoor?: Door }>()
const emit = defineEmits<{ down: [Point], move: [Point], up: [Point], leave: [], door: [Door] }>()
const root = ref<HTMLElement>()

/** cell under the pointer and the neighbor across the closest side */
function point (e: PointerEvent): Point {
  const rect = root.value!.getBoundingClientRect()
  const x = Math.min(Math.max((e.clientX - rect.left) / rect.width * COLS, 0), COLS - 0.001)
  const y = Math.min(Math.max((e.clientY - rect.top) / rect.height * ROWS, 0), ROWS - 0.001)
  const [r, c] = [Math.floor(y) + 1, Math.floor(x) + 1]
  const [fx, fy] = [x % 1, y % 1]
  const sides = [[fx, 0, -1], [1 - fx, 0, 1], [fy, -1, 0], [1 - fy, 1, 0]].sort((a, b) => a[0] - b[0])
  if (e.type === 'pointerdown') (e.target as Element).releasePointerCapture(e.pointerId) // touch drag
  return { cell: cell(r, c), neighbor: cell(r + sides[0][1], c + sides[0][2]), near: sides[0][0] < 0.25 }
}

/** a press on a door that can be opened is not a press on the square under it */
const keep = (e: PointerEvent, d: Door) => { if (props.doorClickable?.(d)) e.stopPropagation() }

function pieceBox (p: Piece) {
  const [w, h] = sizeOf(defOf(props.mission, p.type)!, p.rot)
  return box(p.at, w, h)
}
const piecePic = (p: Piece) => pic(`img/${pieceImg(p)}`, kindOf(defOf(props.mission, p.type)!))
function pieceImg (p: Piece) {
  const { img } = defOf(props.mission, p.type)!
  return Array.isArray(img) ? img[p.rot % 180 ? 1 : 0] : img
}
function pieceStyle (p: Piece) {
  const def = defOf(props.mission, p.type)!
  // two-image pieces already have the vertical drawing: only the half turn is left to do
  const turn = Array.isArray(def.img) ? (p.rot >= 180 ? 180 : 0) : p.rot
  const transform = `rotate(${turn}deg)`
  const [w, h] = sizeOf(def, p.rot)
  if (turn % 180 === 0 || w === h) return { transform }
  // a single drawing on its side: size it as it was drawn, then turn it around the middle of the box
  return { position: 'absolute' as const, left: '50%', top: '50%', width: `${h / w * 100}%`, height: `${w / h * 100}%`, transform: `translate(-50%, -50%) ${transform}` }
}

const vertical = (d: Door) => rc(d.a)[0] === rc(d.b)[0]
function doorImg (d: Door) {
  const dir = vertical(d) ? 'vertical' : 'horizontal'
  // once open every door looks the same, except a secret one
  return `${!d.secret && props.isOpen?.(d) ? 'OpenDoor' : DOOR_IMG[doorKind(d)]}_${dir}.png`
}
/** centered on the shared side, which is the left/top side of b */
function doorBox (d: Door) {
  const [r, c] = rc(d.b)
  return vertical(d)
    ? { left: `${(c - 1) / COLS * 100}%`, top: `${(r - 1) / ROWS * 100}%`, height: `${100 / ROWS}%` }
    : { left: `${(c - 1) / COLS * 100}%`, top: `${(r - 1) / ROWS * 100}%`, width: `${100 / COLS}%` }
}
</script>

<style>
.grid { position: relative; aspect-ratio: 1563 / 1146; user-select: none; touch-action: none; }
.grid .bg { position: absolute; inset: 0; width: 100%; height: 100%; }
.grid .layer { position: absolute; }
.grid > .layer.hero { z-index: 7; }
.grid .piece { z-index: 2; pointer-events: none; }
.grid .piece img { width: 100%; height: 100%; object-fit: contain; }
.grid .door { position: absolute; z-index: 8; }
.grid .door.v { transform: translateX(-50%); }
.grid .door.h { transform: translateY(-50%); }
.grid .door.clickable { cursor: pointer; }
.grid .door.passed { opacity: .45; }
.grid .door.clickable:hover { filter: brightness(1.4) drop-shadow(0 0 4px gold); }
.grid .lifted { opacity: .35; }
.grid .drag-ghost { z-index: 9; pointer-events: none; opacity: .8; filter: drop-shadow(0 0 6px gold) drop-shadow(0 0 3px gold); }
.grid .piece.drag-ghost { transform: scale(1.15); }
.grid .fog { background: rgba(0, 0, 0, .75); z-index: 3; }
</style>
