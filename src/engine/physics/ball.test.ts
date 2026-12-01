import { describe, expect, it } from 'vitest'
import type { Ball } from '../types'
import { SUBSTEP_SECONDS } from '../units'
import { integrateBall } from './ball'
import { GRAVITY, MAX_SPEED, ROLLING_DAMPING } from './constants'

function ballAt(x: number, y: number, vx: number, vy: number): Ball {
  return { x, y, vx, vy, heldTicks: 0, saucerArmed: true }
}

describe('integrateBall', () => {
  it('pulls the ball towards the player by 1110 mm/s²', () => {
    const ball = ballAt(100, 100, 0, 0)
    integrateBall(ball, SUBSTEP_SECONDS)
    expect(GRAVITY).toBe(1110)
    expect(ball.vx).toBe(0)
    expect(ball.vy).toBeCloseTo(1110 * SUBSTEP_SECONDS * (1 - ROLLING_DAMPING * SUBSTEP_SECONDS), 9)
    expect(ball.y).toBeCloseTo(100 + ball.vy * SUBSTEP_SECONDS, 9)
  })

  it('slows a rolling ball by 2 % per second', () => {
    const ball = ballAt(100, 100, 1000, 0)
    for (let step = 0; step < 600; step += 1) integrateBall(ball, SUBSTEP_SECONDS)
    expect(ball.vx).toBeCloseTo(1000 * 0.98, 0)
  })

  it('caps the speed at 6000 mm/s without turning the ball', () => {
    const ball = ballAt(100, 100, 9000, -9000)
    integrateBall(ball, SUBSTEP_SECONDS)
    expect(Math.hypot(ball.vx, ball.vy)).toBeCloseTo(MAX_SPEED, 6)
    expect(ball.vx / ball.vy).toBeCloseTo(-1, 3)
  })
})
