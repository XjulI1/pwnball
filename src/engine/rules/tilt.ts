import type { Buttons, GameEvent, GameState, NudgeDirection } from '../types'
import { NUDGE_SPEED, WARNING_TICKS, WARNINGS_BEFORE_TILT } from './catalog'

const PUSH: Record<NudgeDirection, { x: number; y: number }> = {
  left: { x: -NUDGE_SPEED, y: 0 },
  right: { x: NUDGE_SPEED, y: 0 },
  up: { x: 0, y: -NUDGE_SPEED },
}

/** Clears one warning after 4 s without nudge nor clearing. */
export function decayWarnings(state: GameState): void {
  const { rules } = state
  if (rules.warnings === 0) return
  rules.warningTicks += 1
  if (rules.warningTicks < WARNING_TICKS) return
  rules.warnings -= 1
  rules.warningTicks = 0
}

/** Shakes the table: pushes a rolling ball and counts a warning, or tilts on one warning too many. */
export function applyNudge(state: GameState, nudge: NudgeDirection | null, events: GameEvent[]): void {
  const { rules, ball } = state
  if (!nudge || rules.tilted) return
  if (ball.heldTicks === 0) {
    ball.vx += PUSH[nudge].x
    ball.vy += PUSH[nudge].y
  }
  if (rules.warnings >= WARNINGS_BEFORE_TILT) {
    rules.tilted = true
    events.push({ type: 'tilt' })
    return
  }
  rules.warnings += 1
  rules.warningTicks = 0
  events.push({ type: 'tiltWarning', warnings: rules.warnings })
}

/** The buttons the table obeys: during a tilt the flippers are dead. */
export function obeyedButtons(state: GameState, buttons: Buttons): Buttons {
  return state.rules.tilted ? { left: false, right: false, launch: buttons.launch } : buttons
}
