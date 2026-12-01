import type { Ball } from '../types'
import { GRAVITY, MAX_SPEED, ROLLING_DAMPING } from './constants'

/** Advances a free ball by `dt` seconds: slope gravity, rolling slowdown, speed cap, then motion. */
export function integrateBall(ball: Ball, dt: number): void {
  ball.vy += GRAVITY * dt
  const damping = 1 - ROLLING_DAMPING * dt
  ball.vx *= damping
  ball.vy *= damping
  const speed = Math.hypot(ball.vx, ball.vy)
  if (speed > MAX_SPEED) {
    ball.vx *= MAX_SPEED / speed
    ball.vy *= MAX_SPEED / speed
  }
  ball.x += ball.vx * dt
  ball.y += ball.vy * dt
}
