import type { GameInput, NudgeDirection } from '../engine'

/** An engine button. */
export type Button = Exclude<keyof GameInput, 'nudge'>

/** A game screen command. */
export type Command = 'pause'

const BUTTONS: Readonly<Record<string, Button>> = {
  ShiftLeft: 'left',
  ArrowLeft: 'left',
  KeyZ: 'left',
  ShiftRight: 'right',
  ArrowRight: 'right',
  Slash: 'right',
  Space: 'launch',
  ArrowDown: 'launch',
  Enter: 'launch',
}

const COMMANDS: Readonly<Record<string, Command>> = { KeyP: 'pause', Escape: 'pause' }

const NUDGES: Readonly<Record<string, NudgeDirection>> = { KeyX: 'left', Period: 'right', ArrowUp: 'up' }

/** Engine button of a physical key (`KeyboardEvent.code`), or `null`. */
export function buttonFor(code: string): Button | null {
  return BUTTONS[code] ?? null
}

/** Game screen command of a physical key, or `null`. */
export function commandFor(code: string): Command | null {
  return COMMANDS[code] ?? null
}

/** Nudge of a physical key, or `null`. */
export function nudgeFor(code: string): NudgeDirection | null {
  return NUDGES[code] ?? null
}

/** Keys held down, read as engine buttons. */
export type KeyboardState = {
  press(code: string): boolean
  release(code: string): boolean
  clear(): void
  input(): GameInput
}

/** A keyboard with nothing held. */
export function createKeyboardState(): KeyboardState {
  const held = new Set<string>()
  const isHeld = (button: Button) => [...held].some((code) => BUTTONS[code] === button)
  return {
    press(code) {
      if (!buttonFor(code)) return false
      held.add(code)
      return true
    },
    release(code) {
      return held.delete(code)
    },
    clear() {
      held.clear()
    },
    input() {
      return { left: isHeld('left'), right: isHeld('right'), launch: isHeld('launch') }
    },
  }
}
