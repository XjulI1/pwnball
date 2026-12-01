import { describe, expect, it } from 'vitest'
import { runSubstep } from './substep'
import { TABLE } from './table/table'
import { gameWith } from './testing/builders'
import { runTicks } from './testing/run'
import { distance } from './vector'

const NONE = { left: false, right: false, launch: false }
const FW1 = { x: 195, y: 245 }

describe('ball physics on the table', () => {
  it('falls freely for one second', () => {
    const run = runTicks(gameWith({ ball: { x: 250, y: 490 } }), 60)
    const { ball } = run.state
    expect(ball.vy).toBeGreaterThanOrEqual(1090)
    expect(ball.vy).toBeLessThanOrEqual(1110)
    expect(ball.vx).toBe(0)
    expect(ball.y - 490).toBeGreaterThanOrEqual(540)
    expect(ball.y - 490).toBeLessThanOrEqual(560)
  })

  it('caps an excessive speed without turning the ball', () => {
    const run = runTicks(gameWith({ ball: { x: 250, y: 500 }, velocity: { x: 9000, y: 0 } }), 1)
    const { vx, vy } = run.state.ball
    expect(Math.hypot(vx, vy)).toBeLessThanOrEqual(6000)
    expect(Math.abs(Math.atan2(vy, vx))).toBeLessThan(0.005)
  })

  it('bounces off a rail with a restitution of 0.45', () => {
    const run = runTicks(gameWith({ ball: { x: 25, y: 450 }, velocity: { x: -1000, y: 0 } }), 1)
    expect(run.state.ball.vx).toBeCloseTo(450, 0)
  })

  it('bounces off a passive slingshot side with a restitution of 0.75', () => {
    const state = gameWith({ ball: { x: 64.5, y: 785 }, velocity: { x: 1000, y: 0 } })
    for (let step = 0; step < 20 && state.ball.vx > 0; step += 1) runSubstep(state, NONE, [])
    expect(state.ball.vx).toBeCloseTo(-750, 0)
  })

  it('applies friction along the rail', () => {
    const run = runTicks(gameWith({ ball: { x: 25, y: 450 }, velocity: { x: -1000, y: 1000 } }), 1)
    const free = runTicks(gameWith({ ball: { x: 350, y: 450 }, velocity: { x: 0, y: 1000 } }), 1)
    expect(run.state.ball.vy).toBeGreaterThanOrEqual(855)
    expect(run.state.ball.vy).toBeLessThanOrEqual(1020)
    expect(free.state.ball.vy - run.state.ball.vy).toBeGreaterThanOrEqual(100)
  })

  it('rolls a ball resting near the top of a top lane guide off it', () => {
    const run = runTicks(gameWith({ ball: { x: 274.56, y: 87.51 } }), 120)
    expect(distance(run.state.ball, { x: 274.56, y: 87.51 })).toBeGreaterThan(30)
  })

  it('never crosses the orbit guide at full speed', () => {
    const run = runTicks(gameWith({ ball: { x: 150, y: 450 }, velocity: { x: -6000, y: 0 } }), 10)
    for (const ball of run.trace) expect(ball.x).toBeGreaterThanOrEqual(63)
    expect(run.trace[1]?.vx).toBeGreaterThan(0)
  })

  it('never enters a firewall at full speed', () => {
    const run = runTicks(gameWith({ ball: { x: 195, y: 400 }, velocity: { x: 0, y: -6000 } }), 10)
    for (const ball of run.trace) expect(distance(ball, FW1)).toBeGreaterThan(37)
    expect(TABLE.colliders.length).toBeGreaterThan(0)
  })
})
