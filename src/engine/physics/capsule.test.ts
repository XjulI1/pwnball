import { describe, expect, it } from 'vitest'
import { boundsOf, capsuleContact, isWithin } from './capsule'

const horizontal = { a: { x: 0, y: 100 }, b: { x: 100, y: 100 }, radius: 2 }

describe('capsuleContact', () => {
  it('finds the closest point in the middle of the segment', () => {
    const contact = capsuleContact(40, 90, horizontal, 13.5)
    expect(contact).not.toBeNull()
    expect(contact?.point).toEqual({ x: 40, y: 100 })
    expect(contact?.t).toBeCloseTo(0.4, 12)
    expect(contact?.normal).toEqual({ x: 0, y: -1 })
    expect(contact?.depth).toBeCloseTo(5.5, 12)
  })

  it('uses the nearest end beyond the segment', () => {
    const contact = capsuleContact(-9, 100, horizontal, 13.5)
    expect(contact?.point).toEqual({ x: 0, y: 100 })
    expect(contact?.normal).toEqual({ x: -1, y: 0 })
    expect(contact?.depth).toBeCloseTo(6.5, 12)
  })

  it('reports nothing beyond the contact radius', () => {
    expect(capsuleContact(50, 84.4, horizontal, 13.5)).toBeNull()
    expect(capsuleContact(115.6, 100, horizontal, 13.5)).toBeNull()
  })

  it('treats a capsule reduced to a point as a disc', () => {
    const post = { a: { x: 10, y: 10 }, b: { x: 10, y: 10 }, radius: 24 }
    const contact = capsuleContact(10, 40, post, 13.5)
    expect(contact?.normal).toEqual({ x: 0, y: 1 })
    expect(contact?.depth).toBeCloseTo(7.5, 12)
  })

  it('still gives a unit normal when the centre lies on the axis', () => {
    const contact = capsuleContact(50, 100, horizontal, 13.5)
    expect(Math.hypot(contact?.normal.x ?? 0, contact?.normal.y ?? 0)).toBeCloseTo(1, 12)
    expect(contact?.depth).toBeCloseTo(15.5, 12)
  })
})

describe('boundsOf', () => {
  it('widens the box of a capsule by its radius and the margin', () => {
    const bounds = boundsOf({ a: { x: 10, y: 50 }, b: { x: 30, y: 20 }, radius: 2 }, 13.5)
    expect(bounds).toEqual({ minX: -5.5, minY: 4.5, maxX: 45.5, maxY: 65.5 })
    expect(isWithin(0, 10, bounds)).toBe(true)
    expect(isWithin(-6, 10, bounds)).toBe(false)
  })
})
