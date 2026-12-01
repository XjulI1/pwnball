import { BUMPER_KICK } from '../physics/constants'
import type { Ball, BumperId, GameEvent, Vec } from '../types'

/** Fires a firewall touched by an approaching ball: extra speed along the contact normal. */
export function fireBumper(ball: Ball, id: BumperId, normal: Vec, approach: number, events: GameEvent[]): void {
  if (approach <= 0) return
  ball.vx += normal.x * BUMPER_KICK
  ball.vy += normal.y * BUMPER_KICK
  events.push({ type: 'bumperHit', id })
}
