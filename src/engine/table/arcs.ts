import type { Vec } from '../types'
import { degToRad } from '../units'

/** Point at `angleDeg` on the circle of `center` and `radius` (clockwise angles, y towards the player). */
export function pointOnCircle(center: Vec, radius: number, angleDeg: number): Vec {
  const angle = degToRad(angleDeg)
  return { x: center.x + radius * Math.cos(angle), y: center.y + radius * Math.sin(angle) }
}

/** The `segments + 1` points of an arc from `fromDeg` to `toDeg`, both included. */
export function arcPoints(center: Vec, radius: number, fromDeg: number, toDeg: number, segments: number): Vec[] {
  return Array.from({ length: segments + 1 }, (_, index) =>
    pointOnCircle(center, radius, fromDeg + ((toDeg - fromDeg) * index) / segments),
  )
}

/** Consecutive pairs of a polyline. */
export function polylineSegments(points: readonly Vec[]): [Vec, Vec][] {
  return points.slice(1).map((point, index) => [points[index] as Vec, point])
}
