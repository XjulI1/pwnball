import type { Ball, Vec } from '../types'
import type { Contact } from './capsule'
import { FRICTION, RESTING_SPEED } from './constants'

const STILL: Vec = { x: 0, y: 0 }

/**
 * Pushes the ball out of the obstacle and, if it was approaching it, bounces it with the given
 * restitution and Coulomb friction, relative to the velocity of the surface. A ball merely resting
 * against the obstacle rolls along it without friction.
 * Returns the approach speed along the normal (0 when the ball was already moving away).
 */
export function resolveContact(ball: Ball, contact: Contact, restitution: number, surface: Vec = STILL): number {
  const { normal } = contact
  ball.x += normal.x * contact.depth
  ball.y += normal.y * contact.depth

  const relativeX = ball.vx - surface.x
  const relativeY = ball.vy - surface.y
  const normalSpeed = relativeX * normal.x + relativeY * normal.y
  if (normalSpeed >= 0) return 0

  const resting = -normalSpeed < RESTING_SPEED
  const bounce = resting ? 0 : restitution
  const impulse = -(1 + bounce) * normalSpeed
  const afterX = relativeX + impulse * normal.x
  const afterY = relativeY + impulse * normal.y

  const along = afterX * normal.x + afterY * normal.y
  const tangentX = afterX - along * normal.x
  const tangentY = afterY - along * normal.y
  const tangentSpeed = Math.hypot(tangentX, tangentY)
  const kept = resting || tangentSpeed === 0 ? 1 : Math.max(0, tangentSpeed - FRICTION * impulse) / tangentSpeed

  ball.vx = surface.x + along * normal.x + tangentX * kept
  ball.vy = surface.y + along * normal.y + tangentY * kept
  return -normalSpeed
}
