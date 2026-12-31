/* Material Design Icons (free), as SVG paths: only the ones imported here end up in the build */
import {
  mdiFloorPlan,
  mdiAccountStar, mdiAlert, mdiAlertOctagon, mdiAutoFix, mdiAxe, mdiBookOpenVariant, mdiBowArrow, mdiCrown, mdiDice1, mdiDice2, mdiDice3,
  mdiDice4, mdiDice5, mdiDice6, mdiMessageText, mdiDoorOpen, mdiGhost, mdiHammer, mdiHeart, mdiIncognito, mdiLockOpenVariant, mdiMagnify, mdiShield,
  mdiShieldOutline, mdiShoePrint, mdiSkull, mdiSofa, mdiStairs, mdiSword, mdiSwordCross, mdiWall, mdiWizardHat, mdiWrench,
  mdiArrowRight, mdiCancel, mdiCardsOutline, mdiCheck, mdiClose, mdiDoorSliding, mdiEye, mdiHeartPlus, mdiHelp, mdiLock, mdiPlus, mdiSkipNext,
  mdiPaw, mdiSwapHorizontal, mdiTreasureChest, mdiDiceMultiple,
  mdiEmoticonHappyOutline, mdiSkullCrossbones
} from '@quasar/extras/mdi-v7'
import type { NoticeKind } from './game/engine.ts'

export const STAT_ICONS = { move: mdiShoePrint, atk: mdiSword, def: mdiShield, hp: mdiHeart, mp: mdiAutoFix }
export const STAT_COLORS = { move: 'green-8', atk: 'blue-grey-8', def: 'amber-9', hp: 'red-8', mp: 'indigo-6' }
export const CLASS_ICONS: Record<string, string> = { barbarian: mdiAxe, dwarf: mdiHammer, elf: mdiBowArrow, wizard: mdiWizardHat, thief: mdiIncognito }
export const ABILITY_ICONS: Record<string, string> = { 'defuse-traps': mdiWrench, 'use-spells': mdiBookOpenVariant, 'break-locks': mdiLockOpenVariant, 'long-range': mdiBowArrow }
export const KIND_ICONS = { furniture: mdiSofa, tile: mdiFloorPlan, block: mdiWall, trap: mdiAlert, monster: mdiGhost, npc: mdiAccountStar }
export const NOTICE_ICONS: Record<NoticeKind, string> = {
  start: mdiCrown, room: mdiDoorOpen, reveal: mdiMagnify, find: mdiMagnify, defeated: mdiSkull, end: mdiStairs, attack: mdiSwordCross, turn: mdiShoePrint, move: mdiShoePrint, dice: mdiDice5, message: mdiMessageText
}
export const TRAP_ICON = mdiAlertOctagon
export const DICE = [mdiDice1, mdiDice2, mdiDice3, mdiDice4, mdiDice5, mdiDice6]
/** HeroQuest combat die: 3 skulls, 2 white shields, 1 black shield */
export const COMBAT_DIE = (n: number) => n <= 3
  ? { icon: mdiSkull, name: 'skull' }
  : n <= 5 ? { icon: mdiShieldOutline, name: 'whiteShield' } : { icon: mdiShield, name: 'blackShield' }
export const LEVEL_ICONS = { easy: mdiEmoticonHappyOutline, classic: mdiSwordCross, hard: mdiSkullCrossbones }

/** pictures used in the game log, by the name saved with the entry */
export const LOG_ICONS: Record<string, string> = {
  to: mdiArrowRight, door: mdiDoorOpen, eye: mdiEye, chest: mdiTreasureChest, trap: mdiAlertOctagon, secret: mdiDoorSliding, add: mdiPlus,
  skull: mdiSkull, revive: mdiHeartPlus, hp: mdiHeart, mp: mdiAutoFix, move: mdiShoePrint, combat: mdiSwordCross, lock: mdiLock,
  ask: mdiHelp, yes: mdiCheck, no: mdiClose, ghost: mdiGhost, stairs: mdiStairs, wandering: mdiPaw, next: mdiSkipNext,
  random: mdiDiceMultiple, ban: mdiCancel, search: mdiMagnify, card: mdiCardsOutline, teleport: mdiSwapHorizontal,
  d1: mdiDice1, d2: mdiDice2, d3: mdiDice3, d4: mdiDice4, d5: mdiDice5, d6: mdiDice6,
  whiteShield: mdiShieldOutline, blackShield: mdiShield
}
