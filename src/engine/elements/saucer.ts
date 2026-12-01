import { randomBetween } from '../rng'
import { TABLE } from '../table/table'
import type { GameEvent, GameState } from '../types'

/** Captures a slow ball over the backdoor, or re-arms the backdoor once the ejected ball is clear. */
export function catchInSaucer(state: GameState, events: GameEvent[]): void {
  const { ball } = state
  const { center, captureRadius, maxCaptureSpeed, holdTicks, rearmDistance } = TABLE.saucer
  const gap = Math.hypot(ball.x - center.x, ball.y - center.y)
  if (!ball.saucerArmed) {
    if (gap > rearmDistance) ball.saucerArmed = true
    return
  }
  if (gap >= captureRadius || Math.hypot(ball.vx, ball.vy) >= maxCaptureSpeed) return
  Object.assign(ball, { x: center.x, y: center.y, vx: 0, vy: 0, heldTicks: holdTicks })
  events.push({ type: 'saucerCaptured' })
}

/** Counts down a held ball at the start of a tick and ejects it when the time is up. */
export function holdInSaucer(state: GameState, events: GameEvent[]): void {
  const { ball } = state
  if (ball.heldTicks === 0) return
  ball.heldTicks -= 1
  if (ball.heldTicks > 0) return
  const { ejectAngle, ejectSpread, ejectSpeed } = TABLE.saucer
  const draw = randomBetween(state.rngState, ejectAngle - ejectSpread, ejectAngle + ejectSpread)
  state.rngState = draw.state
  ball.vx = ejectSpeed * Math.cos(draw.value)
  ball.vy = ejectSpeed * Math.sin(draw.value)
  ball.saucerArmed = false
  events.push({ type: 'saucerEjected', angle: draw.value })
}
