import type { Vec } from './types'

export function vec(x: number, y: number): Vec {
  return { x, y }
}

export function add(a: Vec, b: Vec): Vec {
  return { x: a.x + b.x, y: a.y + b.y }
}

export function sub(a: Vec, b: Vec): Vec {
  return { x: a.x - b.x, y: a.y - b.y }
}

export function scale(v: Vec, factor: number): Vec {
  return { x: v.x * factor, y: v.y * factor }
}

export function dot(a: Vec, b: Vec): number {
  return a.x * b.x + a.y * b.y
}

export function length(v: Vec): number {
  return Math.hypot(v.x, v.y)
}

export function distance(a: Vec, b: Vec): number {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

/** Unit vector with the direction of `v`; the zero vector stays zero. */
export function normalize(v: Vec): Vec {
  const size = length(v)
  return size === 0 ? { x: 0, y: 0 } : { x: v.x / size, y: v.y / size }
}

/** Closest point of segment AB to P, with its parameter `t` in [0, 1] along AB. */
export function closestOnSegment(p: Vec, a: Vec, b: Vec): Vec & { t: number } {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const lengthSquared = dx * dx + dy * dy
  if (lengthSquared === 0) return { x: a.x, y: a.y, t: 0 }
  const t = Math.min(1, Math.max(0, ((p.x - a.x) * dx + (p.y - a.y) * dy) / lengthSquared))
  return { x: a.x + t * dx, y: a.y + t * dy, t }
}
