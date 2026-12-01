import { describe, expect, it } from 'vitest'
import { createGame } from '../setup'
import { createAutopilot, scriptedInputs } from './autopilot'
import { runTicks } from './run'

describe('autopilot', () => {
  it('launches the ball and scores points on its first ball', () => {
    const pilot = createAutopilot(3)
    const run = runTicks(createGame(3), 60 * 120, (state) => pilot(state), (state) => state.ballNumber > 1)
    expect(run.events.some((event) => event.type === 'ballLaunched')).toBe(true)
    expect(run.state.score).toBeGreaterThan(0)
  })

  it('scripts the same inputs for the same seed', () => {
    expect(scriptedInputs(9, 200)).toEqual(scriptedInputs(9, 200))
  })
})
