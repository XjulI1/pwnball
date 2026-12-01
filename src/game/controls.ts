import type { FlipperSide, GameInput, NudgeDirection } from '../engine'
import { createKeyboardState } from './keyboard'
import { createTouchState } from './touch'

/** Where the last command came from. */
export type InputMode = 'keyboard' | 'touch'

/** Keyboard, fingers and launch button, read together as one set of engine buttons. */
export type Controls = {
  pressKey(code: string): boolean
  releaseKey(code: string): boolean
  touchDown(pointerId: number, side: FlipperSide): void
  touchUp(pointerId: number): void
  touchCancel(pointerId: number): void
  holdLaunchButton(held: boolean): void
  nudge(direction: NudgeDirection, source: InputMode): void
  releaseAll(): void
  input(): GameInput
  mode(): InputMode
}

/** Controls with nothing pressed, starting in the given input mode. */
export function createControls(initialMode: InputMode = 'keyboard'): Controls {
  const keyboard = createKeyboardState()
  const touch = createTouchState()
  let launchButton = false
  let pendingNudge: NudgeDirection | null = null
  let mode: InputMode = initialMode
  return {
    pressKey(code) {
      const known = keyboard.press(code)
      if (known) mode = 'keyboard'
      return known
    },
    releaseKey(code) {
      return keyboard.release(code)
    },
    touchDown(pointerId, side) {
      touch.down(pointerId, side)
      mode = 'touch'
    },
    touchUp(pointerId) {
      touch.up(pointerId)
    },
    touchCancel(pointerId) {
      touch.cancel(pointerId)
    },
    holdLaunchButton(held) {
      launchButton = held
      if (held) mode = 'touch'
    },
    nudge(direction, source) {
      pendingNudge = direction
      mode = source
    },
    releaseAll() {
      keyboard.clear()
      touch.clear()
      launchButton = false
      pendingNudge = null
    },
    input() {
      const keys = keyboard.input()
      const fingers = touch.sides()
      const nudge = pendingNudge
      pendingNudge = null
      return {
        left: keys.left || fingers.left,
        right: keys.right || fingers.right,
        launch: keys.launch || launchButton,
        nudge,
      }
    },
    mode() {
      return mode
    },
  }
}
