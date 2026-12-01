import { describe, expect, it } from 'vitest'
import { add, closestOnSegment, distance, dot, length, normalize, scale, sub, vec } from './vector'

describe('vector', () => {
  it('adds, subtracts and scales', () => {
    expect(add(vec(1, 2), vec(3, 4))).toEqual({ x: 4, y: 6 })
    expect(sub(vec(1, 2), vec(3, 5))).toEqual({ x: -2, y: -3 })
    expect(scale(vec(1, -2), 3)).toEqual({ x: 3, y: -6 })
  })

  it('measures dot products, lengths and distances', () => {
    expect(dot(vec(1, 2), vec(3, 4))).toBe(11)
    expect(length(vec(3, 4))).toBe(5)
    expect(distance(vec(1, 1), vec(4, 5))).toBe(5)
  })

  it('normalizes, leaving a zero vector at zero', () => {
    expect(normalize(vec(0, 5))).toEqual({ x: 0, y: 1 })
    expect(normalize(vec(0, 0))).toEqual({ x: 0, y: 0 })
  })

  it('finds the closest point of a segment with a parameter clamped to [0, 1]', () => {
    const a = vec(0, 0)
    const b = vec(10, 0)
    expect(closestOnSegment(vec(4, 3), a, b)).toEqual({ x: 4, y: 0, t: 0.4 })
    expect(closestOnSegment(vec(-5, 3), a, b)).toEqual({ x: 0, y: 0, t: 0 })
    expect(closestOnSegment(vec(15, -3), a, b)).toEqual({ x: 10, y: 0, t: 1 })
  })

  it('treats a degenerate segment as a point', () => {
    expect(closestOnSegment(vec(3, 3), vec(1, 1), vec(1, 1))).toEqual({ x: 1, y: 1, t: 0 })
  })
})
