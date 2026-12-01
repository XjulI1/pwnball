import { describe, expect, it } from 'vitest'
import { TABLE } from '../table/table'
import { gameWith } from './builders'
import { isInsideTable, maxPenetration } from './invariants'
import { runTicks } from './run'

describe('gameWith', () => {
  it('places the ball, raises flippers, drops ports and sets counters', () => {
    const state = gameWith({
      ball: { x: 250, y: 600 },
      velocity: { x: 10, y: -20 },
      raised: ['left'],
      ports: { '80': false },
      ballNumber: 2,
      score: 1234,
    })
    expect(state.ball).toMatchObject({ x: 250, y: 600, vx: 10, vy: -20 })
    expect(state.flippers.left.angle).toBe(TABLE.flippers.left.raisedAngle)
    expect(state.buttons.left).toBe(true)
    expect(state.ports).toEqual({ '22': true, '80': false, '443': true })
    expect([state.ballNumber, state.score]).toEqual([2, 1234])
  })
})

describe('runTicks', () => {
  it('applies ticks, traces the ball and can stop early', () => {
    const run = runTicks(gameWith({ ball: { x: 250, y: 450 } }), 30, undefined, (state) => state.ball.y > 460)
    expect(run.ticks).toBeLessThan(30)
    expect(run.trace).toHaveLength(run.ticks)
    expect(run.state.tickCount).toBe(run.ticks)
  })
})

describe('invariants', () => {
  it('measures the overlap with an obstacle', () => {
    expect(maxPenetration(gameWith({ ball: { x: 250, y: 600 } }))).toBe(0)
    expect(maxPenetration(gameWith({ ball: { x: 10, y: 450 } }))).toBeCloseTo(5.5, 9)
  })

  it('tells whether the ball is inside the table outline', () => {
    expect(isInsideTable(gameWith({ ball: { x: 250, y: 600 } }))).toBe(true)
    expect(isInsideTable(gameWith({ ball: { x: 20, y: 40 } }))).toBe(false)
  })
})
