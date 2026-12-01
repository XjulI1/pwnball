import { rotateFlippers } from './physics/flippers'
import { isShieldUp } from './rules/chances'
import { drawSkillLane, rulesForNewBall } from './rules/state'
import { ballOnPlunger, BALLS_PER_GAME } from './setup'
import { TABLE } from './table/table'
import type { GameEvent, GameState } from './types'
import { secondsToTicks, SUBSTEP_SECONDS, SUBSTEPS } from './units'

/** Length of the end-of-ball pause, in ticks. */
export const END_OF_BALL_TICKS = secondsToTicks(2)

const RELEASED = { left: false, right: false }

/** Loses the ball once its centre has passed the bottom of the table. */
export function checkBallLost(state: GameState, events: GameEvent[]): void {
  if (state.ball.y <= TABLE.lossY) return
  if (isShieldUp(state.rules)) {
    state.rules.shieldTicksLeft = 0
    state.ball = ballOnPlunger()
    state.plungerTicks = 0
    events.push({ type: 'ballSaved' })
    return
  }
  state.phase = 'ballLost'
  state.phaseTicksLeft = END_OF_BALL_TICKS
  events.push({ type: 'ballLost', ballNumber: state.ballNumber })
}

/** One tick of the end-of-ball pause: flippers drop, then the next ball comes or the game ends. */
export function runEndOfBall(state: GameState, events: GameEvent[]): void {
  for (let step = 0; step < SUBSTEPS; step += 1) rotateFlippers(state, RELEASED, SUBSTEP_SECONDS)
  state.phaseTicksLeft -= 1
  if (state.phaseTicksLeft > 0) return
  if (state.rules.extraBalls > 0) {
    state.rules.extraBalls -= 1
    events.push({ type: 'shootAgain' })
    startNewBall(state, events)
    return
  }
  if (state.ballNumber >= BALLS_PER_GAME) {
    state.phase = 'gameOver'
    events.push({ type: 'gameOver', score: state.score })
    return
  }
  state.ballNumber += 1
  startNewBall(state, events)
}

function startNewBall(state: GameState, events: GameEvent[]): void {
  const skill = drawSkillLane(state.rngState)
  state.rngState = skill.rngState
  state.rules = rulesForNewBall(state.rules, skill.lane)
  state.ball = ballOnPlunger()
  state.occupiedSensors = []
  state.plungerTicks = 0
  state.phase = 'playing'
  events.push({ type: 'skillShotOffered', lane: skill.lane })
  events.push({ type: 'ballReady', ballNumber: state.ballNumber })
}
