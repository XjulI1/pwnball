import type { Vec } from '../types'
import { closestOnSegment } from '../vector'

/** Overlap between the ball and an obstacle: unit normal towards the ball, depth, closest axis point and its parameter. */
export type Contact = { normal: Vec; depth: number; point: Vec; t: number }

/** Contact between a ball centred at (x, y) and a capsule, or `null` when they do not touch. */
export function capsuleContact(
  x: number,
  y: number,
  capsule: { a: Vec; b: Vec; radius: number },
  ballRadius: number,
): Contact | null {
  const closest = closestOnSegment({ x, y }, capsule.a, capsule.b)
  const dx = x - closest.x
  const dy = y - closest.y
  const reach = ballRadius + capsule.radius
  const distanceSquared = dx * dx + dy * dy
  if (distanceSquared >= reach * reach) return null
  const distance = Math.sqrt(distanceSquared)
  return {
    normal: distance > 0 ? { x: dx / distance, y: dy / distance } : axisNormal(capsule.a, capsule.b),
    depth: reach - distance,
    point: { x: closest.x, y: closest.y },
    t: closest.t,
  }
}

function axisNormal(a: Vec, b: Vec): Vec {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const size = Math.hypot(dx, dy)
  return size === 0 ? { x: 0, y: -1 } : { x: dy / size, y: -dx / size }
}

/** Axis-aligned box around a capsule, widened by a margin. */
export type Bounds = { minX: number; minY: number; maxX: number; maxY: number }

/** Box outside which a ball of radius `margin` cannot touch the capsule. */
export function boundsOf(capsule: { a: Vec; b: Vec; radius: number }, margin: number): Bounds {
  const reach = capsule.radius + margin
  return {
    minX: Math.min(capsule.a.x, capsule.b.x) - reach,
    minY: Math.min(capsule.a.y, capsule.b.y) - reach,
    maxX: Math.max(capsule.a.x, capsule.b.x) + reach,
    maxY: Math.max(capsule.a.y, capsule.b.y) + reach,
  }
}

/** True when (x, y) lies inside the box. */
export function isWithin(x: number, y: number, bounds: Bounds): boolean {
  return x >= bounds.minX && x <= bounds.maxX && y >= bounds.minY && y <= bounds.maxY
}
