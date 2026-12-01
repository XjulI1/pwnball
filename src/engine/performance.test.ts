import { describe, expect, it } from 'vitest'
import { createGame } from './setup'
import { createAutopilot } from './testing/autopilot'
import { runTicks } from './testing/run'

describe('performance', () => {
  it('simulates one minute of play in less than a second', () => {
    const pilot = createAutopilot(21)
    const started = performance.now()
    runTicks(createGame(21), 3600, (state) => pilot(state))
    expect(performance.now() - started).toBeLessThan(1000)
  })
})
