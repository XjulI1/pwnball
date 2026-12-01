import { SLINGSHOT_KICK, SLINGSHOT_THRESHOLD } from '../physics/constants'
import type { Ball, FlipperSide, GameEvent, Vec } from '../types'

/** Fires an active slingshot face hit hard enough; returns whether it fired. */
export function fireSlingshot(ball: Ball, side: FlipperSide, faceNormal: Vec, approach: number, events: GameEvent[]): boolean {
  if (approach < SLINGSHOT_THRESHOLD) return false
  ball.vx += faceNormal.x * SLINGSHOT_KICK
  ball.vy += faceNormal.y * SLINGSHOT_KICK
  events.push({ type: 'slingshotHit', side })
  return true
}
