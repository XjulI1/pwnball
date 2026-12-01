import { countDownPortsReset } from './elements/ports'
import { holdInSaucer } from './elements/saucer'
import { runEndOfBall } from './lifecycle'
import { applyRules, countDownRules } from './rules/apply'
import { applyNudge, decayWarnings, obeyedButtons } from './rules/tilt'
import { operatePlunger } from './physics/plunger'
import { awardPoints } from './scoring'
import { runSubstep } from './substep'
import type { Buttons, FlipperSide, GameEvent, GameInput, GameState, TickResult } from './types'
import { SUBSTEPS } from './units'

const RELEASED: GameInput = { left: false, right: false, launch: false }

/** Advances a game by one tick of 1/60 s with the given buttons, without modifying `state`. */
export function tick(state: GameState, input: GameInput): TickResult {
  const next = structuredClone(state)
  next.tickCount += 1
  const events: GameEvent[] = []
  if (next.phase === 'gameOver') return { state: next, events }

  countDownPortsReset(next, events)
  if (next.phase === 'ballLost') {
    runEndOfBall(next, events)
    next.buttons = { ...RELEASED }
    return { state: next, events: awardPoints(next, events) }
  }

  decayWarnings(next)
  applyNudge(next, input.nudge ?? null, events)
  const buttons = obeyedButtons(next, { left: input.left, right: input.right, launch: input.launch })
  reportFlipperButtons(next, buttons, events)
  operatePlunger(next, buttons, events)
  holdInSaucer(next, events)
  for (let step = 0; step < SUBSTEPS && next.phase === 'playing'; step += 1) runSubstep(next, buttons, events)
  next.buttons = buttons
  const withRules = applyRules(next, events)
  countDownRules(next.rules)
  return { state: next, events: awardPoints(next, withRules) }
}

function reportFlipperButtons(state: GameState, input: Buttons, events: GameEvent[]): void {
  for (const side of ['left', 'right'] as const satisfies readonly FlipperSide[]) {
    if (input[side] !== state.buttons[side]) {
      events.push({ type: 'flipperMoved', side, direction: input[side] ? 'up' : 'down' })
    }
  }
}
