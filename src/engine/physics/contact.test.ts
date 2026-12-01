import { describe, expect, it } from 'vitest'
import type { Ball } from '../types'
import { capsuleContact } from './capsule'
import { resolveContact } from './contact'

const floor = { a: { x: 0, y: 100 }, b: { x: 1000, y: 100 }, radius: 0 }

function ballAt(x: number, y: number, vx: number, vy: number): Ball {
  return { x, y, vx, vy, heldTicks: 0, saucerArmed: true }
}

function hit(ball: Ball, restitution: number, surface = { x: 0, y: 0 }): number {
  const contact = capsuleContact(ball.x, ball.y, floor, 13.5)
  if (!contact) throw new Error('expected a contact')
  return resolveContact(ball, contact, restitution, surface)
}

describe('resolveContact', () => {
  it('moves the ball back to the contact radius', () => {
    const ball = ballAt(500, 90, 0, 0)
    hit(ball, 0.5)
    expect(ball.y).toBeCloseTo(86.5, 12)
  })

  it('sends the normal speed back scaled by the restitution and reports the approach speed', () => {
    const ball = ballAt(500, 90, 0, 1000)
    expect(hit(ball, 0.45)).toBeCloseTo(1000, 9)
    expect(ball.vy).toBeCloseTo(-450, 9)
  })

  it('does not bounce a ball arriving below 30 mm/s', () => {
    const ball = ballAt(500, 90, 0, 20)
    hit(ball, 0.75)
    expect(ball.vy).toBeCloseTo(0, 12)
  })

  it('takes at most 0.1 times the normal impulse off the tangential speed', () => {
    const ball = ballAt(500, 90, 1000, 1000)
    hit(ball, 0.45)
    expect(ball.vx).toBeCloseTo(1000 - 0.1 * 1450, 9)
  })

  it('stops a slow slide without reversing it', () => {
    const ball = ballAt(500, 90, 10, 500)
    hit(ball, 0.45)
    expect(ball.vx).toBeCloseTo(0, 12)
  })

  it('leaves a ball that already moves away untouched apart from the push out', () => {
    const ball = ballAt(500, 90, 300, -200)
    expect(hit(ball, 0.45)).toBe(0)
    expect(ball.vx).toBe(300)
    expect(ball.vy).toBe(-200)
  })

  it('adds the velocity of a moving surface to the bounce', () => {
    const ball = ballAt(500, 90, 0, 0)
    const approach = hit(ball, 0.5, { x: 0, y: -1000 })
    expect(approach).toBeCloseTo(1000, 9)
    expect(ball.vy).toBeCloseTo(-1500, 9)
  })
})
