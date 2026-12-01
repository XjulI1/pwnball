import { describe, expect, it } from 'vitest'
import { createGame } from './setup'
import { gameWith } from './testing/builders'
import { runTicks } from './testing/run'
import { tick } from './tick'

const ALL_PRESSED = { left: true, right: true, launch: true }

describe('tick', () => {
  it('leaves the given state untouched', () => {
    const state = gameWith({ ball: { x: 250, y: 450 }, velocity: { x: 300, y: -200 } })
    const copy = structuredClone(state)
    tick(state, ALL_PRESSED)
    expect(state).toEqual(copy)
  })

  it('counts ticks', () => {
    expect(runTicks(createGame(1), 10).state.tickCount).toBe(10)
  })

  it('freezes a finished game apart from the tick counter', () => {
    const over = gameWith({ phase: 'gameOver', ball: { x: 250, y: 450 } })
    const run = runTicks(over, 60, ALL_PRESSED)
    expect(run.events).toEqual([])
    expect({ ...run.state, tickCount: 0 }).toEqual({ ...over, tickCount: 0 })
    expect(run.state.tickCount).toBe(60)
  })
})
