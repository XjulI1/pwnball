import { describe, expect, it } from 'vitest'
import { createGame } from './setup'
import { createAutopilot, scriptedInputs } from './testing/autopilot'
import { runTicks } from './testing/run'

describe('determinism', () => {
  it('plays the same game twice from the same seed and inputs', () => {
    const play = () => {
      const pilot = createAutopilot(11)
      return runTicks(createGame(11), 3600, (state) => pilot(state))
    }
    const first = play()
    const second = play()
    expect(second.state).toEqual(first.state)
    expect(second.events).toEqual(first.events)
    expect(first.events.length).toBeGreaterThan(0)
  })

  it('carries on identically after a JSON round trip', () => {
    const inputs = scriptedInputs(4, 1200)
    const halfway = runTicks(createGame(4), 600, (_, index) => inputs[index - 1] ?? inputs[0]!).state
    const reloaded = JSON.parse(JSON.stringify(halfway))
    const rest = (_: unknown, index: number) => inputs[600 + index - 1] ?? inputs[0]!
    expect(runTicks(reloaded, 600, rest).state).toEqual(runTicks(halfway, 600, rest).state)
  })
})
