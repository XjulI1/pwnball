import { describe, expect, it } from 'vitest'
import { TABLE } from './table/table'
import { gameWith } from './testing/builders'
import { eventsOf, runTicks, ticksOf } from './testing/run'
import type { FlipperSide, Vec } from './types'

function slingFace(side: FlipperSide) {
  const face = TABLE.colliders.find((collider) => collider.kind === 'slingFace' && collider.side === side)
  if (face?.kind !== 'slingFace') throw new Error('missing slingshot face')
  return face
}

function approachFace(side: FlipperSide, speed: number): { ball: Vec; velocity: Vec; normal: Vec } {
  const { capsule, normal } = slingFace(side)
  const middle = { x: (capsule.a.x + capsule.b.x) / 2, y: (capsule.a.y + capsule.b.y) / 2 }
  const gap = TABLE.ballRadius + capsule.radius + 1.5
  return {
    ball: { x: middle.x + normal.x * gap, y: middle.y + normal.y * gap },
    velocity: { x: -normal.x * speed, y: -normal.y * speed },
    normal,
  }
}

describe('firewalls', () => {
  it('kicks a slow ball back towards the player', () => {
    const run = runTicks(gameWith({ ball: { x: 250, y: 380 }, velocity: { x: 0, y: -300 } }), 6)
    expect(eventsOf(run, 'bumperHit')).toEqual([{ type: 'bumperHit', id: 'FW-3' }])
    expect(run.state.ball.vy).toBeGreaterThanOrEqual(1200)
  })

  it('reports one event per contact', () => {
    const run = runTicks(gameWith({ ball: { x: 195, y: 300 }, velocity: { x: 0, y: -500 } }), 30)
    expect(eventsOf(run, 'bumperHit')).toEqual([{ type: 'bumperHit', id: 'FW-1' }])
  })
})

describe('slingshots', () => {
  it('fires the active face', () => {
    const { ball, velocity, normal } = approachFace('left', 500)
    const run = runTicks(gameWith({ ball, velocity }), 2)
    expect(eventsOf(run, 'slingshotHit')).toEqual([{ type: 'slingshotHit', side: 'left' }])
    expect(run.state.ball.vx * normal.x + run.state.ball.vy * normal.y).toBeGreaterThanOrEqual(1300)
  })

  it('only bounces a ball arriving too softly', () => {
    const { ball, velocity, normal } = approachFace('right', 100)
    const run = runTicks(gameWith({ ball, velocity }), 3)
    expect(eventsOf(run, 'slingshotHit')).toEqual([])
    expect(run.state.ball.vx * normal.x + run.state.ball.vy * normal.y).toBeLessThan(100)
  })

  it('does not fire from a passive side', () => {
    const run = runTicks(gameWith({ ball: { x: 64.5, y: 785 }, velocity: { x: 500, y: 0 } }), 3)
    expect(eventsOf(run, 'slingshotHit')).toEqual([])
  })
})

describe('ports', () => {
  it('drops a port hit firmly and lets the ball through', () => {
    const run = runTicks(gameWith({ ball: { x: 439.5, y: 510 }, velocity: { x: 800, y: 0 } }), 1)
    expect(eventsOf(run, 'portDropped')).toEqual([{ type: 'portDropped', id: '80' }])
    expect(run.state.ports['80']).toBe(false)
    expect(run.state.ball.vx).toBeGreaterThan(790)
  })

  it('keeps a port up when it is only brushed', () => {
    const run = runTicks(gameWith({ ball: { x: 439.5, y: 470 }, velocity: { x: 200, y: 0 } }), 4)
    expect(eventsOf(run, 'portDropped')).toEqual([])
    expect(run.state.ports['22']).toBe(true)
    expect(run.state.ball.vx).toBeLessThan(0)
  })

  it('completes the bank and raises the ports 60 ticks later', () => {
    const start = gameWith({ ball: { x: 439.5, y: 550 }, velocity: { x: 800, y: 0 }, ports: { '22': false, '80': false } })
    const run = runTicks(start, 61)
    expect(ticksOf(run, 'portDropped')).toEqual([1])
    expect(ticksOf(run, 'portBankCompleted')).toEqual([1])
    expect(ticksOf(run, 'portsReset')).toEqual([61])
    expect(runTicks(start, 60).state.ports).toEqual({ '22': false, '80': false, '443': false })
    expect(run.state.ports).toEqual({ '22': true, '80': true, '443': true })
  })
})

describe('patches', () => {
  it('counts a firm hit on patch B and bounces the ball', () => {
    const run = runTicks(gameWith({ ball: { x: 27.5, y: 655 }, velocity: { x: -600, y: 0 } }), 2)
    expect(eventsOf(run, 'patchHit')).toEqual([{ type: 'patchHit', id: 'B' }])
    expect(run.state.ball.vx).toBeGreaterThan(0)
  })
})

describe('servers', () => {
  it('counts a firm hit on the WEB server from below and bounces the ball', () => {
    const run = runTicks(gameWith({ ball: { x: 238, y: 495 }, velocity: { x: 0, y: -900 } }), 6)
    expect(eventsOf(run, 'serverHit')).toEqual([{ type: 'serverHit', id: 'WEB' }])
    expect(run.state.ball.vy).toBeGreaterThan(0)
  })

  it('lets a ball dropped on top of the bank slide off its lower end', () => {
    const run = runTicks(gameWith({ ball: { x: 230, y: 420 } }), 120)
    const leaving = run.trace.find((ball) => ball.y > 480)
    expect(leaving?.x).toBeGreaterThan(285)
    expect(run.state.ball.y).toBeGreaterThan(520)
  })
})
