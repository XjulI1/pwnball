import { describe, expect, it } from 'vitest'
import { flipperContact } from './physics/flippers'
import { isBallOnPlunger } from './physics/plunger'
import { createGame } from './setup'
import { TABLE } from './table/table'
import { createAutopilot } from './testing/autopilot'
import { isInsideTable, maxPenetration } from './testing/invariants'
import { tick } from './tick'
import type { GameState } from './types'

const TEN_MINUTES = 60 * 60 * 10
const STILL_SPEED = 5
const MAX_STILL_TICKS = 300

function restsOnPurpose(state: GameState): boolean {
  const { ball } = state
  if (isBallOnPlunger(ball) || ball.heldTicks > 0) return true
  return (['left', 'right'] as const).some(
    (side) => flipperContact(ball.x, ball.y, TABLE.flippers[side], state.flippers[side].angle, TABLE.ballRadius + 1) !== null,
  )
}

describe('ten minutes of automatic play', () => {
  it('keeps the ball inside the table, out of every obstacle and never stuck', () => {
    let seed = 100
    let state = createGame(seed)
    let pilot = createAutopilot(seed)
    let stillTicks = 0
    let worstPenetration = 0
    let games = 1
    for (let index = 0; index < TEN_MINUTES; index += 1) {
      if (state.phase === 'gameOver') {
        seed += 1
        games += 1
        state = createGame(seed)
        pilot = createAutopilot(seed)
      }
      state = tick(state, pilot(state)).state
      expect(isInsideTable(state), `tick ${index}: ${JSON.stringify(state.ball)}`).toBe(true)
      if (state.phase !== 'playing') continue
      worstPenetration = Math.max(worstPenetration, maxPenetration(state))
      const speed = Math.hypot(state.ball.vx, state.ball.vy)
      stillTicks = speed < STILL_SPEED && !restsOnPurpose(state) ? stillTicks + 1 : 0
      expect(stillTicks, `ball stuck at ${JSON.stringify(state.ball)}`).toBeLessThan(MAX_STILL_TICKS)
    }
    expect(worstPenetration).toBeLessThanOrEqual(0.5)
    expect(games).toBeGreaterThan(1)
  }, 120_000)
})
