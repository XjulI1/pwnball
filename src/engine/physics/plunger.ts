import { TABLE } from '../table/table'
import type { Ball, GameEvent, GameInput, GameState } from '../types'

/** True when the ball rests on the plunger head, ready to be launched. */
export function isBallOnPlunger(ball: Ball): boolean {
  return ball.heldTicks === 0 && ball.x > TABLE.plunger.laneX && ball.y >= TABLE.plunger.restingY
}

/** Launch speed (mm/s) for a compression held for `plungerTicks` ticks. */
export function launchSpeed(plungerTicks: number): number {
  const { baseSpeed, compressionSpeed, maxTicks } = TABLE.plunger
  return baseSpeed + (compressionSpeed * Math.min(plungerTicks, maxTicks)) / maxTicks
}

/** Compresses the spring while the button is held and launches the ball when it is released. */
export function operatePlunger(state: GameState, input: GameInput, events: GameEvent[]): void {
  if (input.launch) {
    state.plungerTicks = Math.min(TABLE.plunger.maxTicks, state.plungerTicks + 1)
    return
  }
  if (!state.buttons.launch) return
  if (isBallOnPlunger(state.ball)) {
    const speed = launchSpeed(state.plungerTicks)
    state.ball.vx = 0
    state.ball.vy = -speed
    events.push({ type: 'ballLaunched', speed })
  }
  state.plungerTicks = 0
}
