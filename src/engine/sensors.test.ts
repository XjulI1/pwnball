import { describe, expect, it } from 'vitest'
import { TABLE } from './table/table'
import { gameWith, velocityTowards } from './testing/builders'
import { eventsOf, runTicks, ticksOf } from './testing/run'
import type { Ball, GameInput } from './types'
import { radToDeg } from './units'

describe('lane sensors', () => {
  it('reports the W lane once while the ball rolls down it', () => {
    const run = runTicks(gameWith({ ball: { x: 250, y: 90 }, velocity: { x: 0, y: 500 } }), 15)
    expect(eventsOf(run, 'laneEntered')).toEqual([{ type: 'laneEntered', lane: 'W' }])
  })

  it('reports the lane again after the ball left and came back', () => {
    const run = runTicks(gameWith({ ball: { x: 250, y: 200 }, velocity: { x: 0, y: -800 } }), 45)
    expect(eventsOf(run, 'laneEntered').map((event) => event.lane)).toEqual(['W', 'W'])
  })

  it.each(TABLE.sensors.map((sensor) => [sensor.id, sensor.center] as const))('names the %s sensor', (id, center) => {
    const run = runTicks(gameWith({ ball: center }), 1)
    expect(eventsOf(run, 'laneEntered')).toEqual([{ type: 'laneEntered', lane: id }])
  })
})

describe('spinner', () => {
  it('spins 6 turns under a ball at 2500 mm/s', () => {
    const run = runTicks(gameWith({ ball: { x: 22, y: 425 }, velocity: { x: 0, y: -2500 } }), 1)
    expect(eventsOf(run, 'spinnerSpun')).toEqual([{ type: 'spinnerSpun', turns: 6 }])
  })

  it('spins the other way too', () => {
    const run = runTicks(gameWith({ ball: { x: 22, y: 415 }, velocity: { x: 0, y: 2500 } }), 1)
    expect(eventsOf(run, 'spinnerSpun')).toEqual([{ type: 'spinnerSpun', turns: 6 }])
  })

  it('stays still under a slow ball', () => {
    const run = runTicks(gameWith({ ball: { x: 22, y: 421 }, velocity: { x: 0, y: -300 } }), 1)
    expect(eventsOf(run, 'spinnerSpun')).toEqual([])
  })
})

describe('orbit', () => {
  it('counts an orbit and brings the ball back onto the table', () => {
    const run = runTicks(gameWith({ ball: { x: 22, y: 540 }, velocity: { x: 0, y: -3000 } }), 180)
    expect(eventsOf(run, 'orbitCompleted')).toHaveLength(1)
    const back = run.trace.slice(ticksOf(run, 'orbitCompleted')[0]).some((ball) => ball.x < 486 && ball.y > 300)
    expect(back).toBe(true)
  })

  it('can be reached from the cradle of the right flipper over a timing window of 8 ticks or more', () => {
    const right: GameInput = { left: false, right: true, launch: false }
    const none: GameInput = { left: false, right: false, launch: false }
    const cradled = runTicks(gameWith({ ball: { x: 286, y: 860 }, raised: ['right'] }), 240, right).state
    const releases = Array.from({ length: 35 }, (_, index) => index + 10)
    const reaching = releases.filter((release) => {
      const run = runTicks(cradled, 240, (_, index) => (index <= release ? none : right))
      return eventsOf(run, 'orbitCompleted').length > 0
    })
    expect(reaching.length).toBeGreaterThanOrEqual(8)
  })

  it('bounces a ball coming the wrong way off the orbit gate', () => {
    const start = { x: 260 + 244 * Math.cos((260 * Math.PI) / 180), y: 260 + 244 * Math.sin((260 * Math.PI) / 180) }
    const run = runTicks(gameWith({ ball: start, velocity: velocityTowards(170, 1500) }), 120)
    expect(eventsOf(run, 'orbitCompleted')).toEqual([])
    const insideOrbit = (ball: Ball) => ball.x < 46 && ball.y > 260 && ball.y < 460
    expect(run.trace.some(insideOrbit)).toBe(false)
    const firstLow = run.trace.findIndex((ball) => ball.y > 120)
    expect(run.trace[firstLow]?.x).toBeGreaterThan(110)
  })
})

describe('backdoor', () => {
  const rolling = { ball: { x: 98, y: 300 }, velocity: { x: 0, y: 500 } }

  it('captures a slow ball, holds it for 1.5 s, then ejects it', () => {
    const run = runTicks(gameWith(rolling), 150)
    const [captured] = ticksOf(run, 'saucerCaptured')
    expect(captured).toBeDefined()
    const at = captured ?? 0
    for (const ball of run.trace.slice(at, at + 89)) expect(ball).toMatchObject({ x: 98, y: 340, vx: 0, vy: 0 })
    expect(ticksOf(run, 'saucerEjected')).toEqual([at + 90])
    const [ejection] = eventsOf(run, 'saucerEjected')
    expect(radToDeg(ejection?.angle ?? 0)).toBeGreaterThanOrEqual(56)
    expect(radToDeg(ejection?.angle ?? 0)).toBeLessThanOrEqual(64)
    const ejected = run.trace[at + 89]
    expect(Math.hypot(ejected?.vx ?? 0, ejected?.vy ?? 0)).toBeGreaterThan(1350)
    expect(ticksOf(run, 'saucerCaptured')).toHaveLength(1)
  })

  it('lets a fast ball roll over it', () => {
    const run = runTicks(gameWith({ ball: { x: 98, y: 280 }, velocity: { x: 0, y: 2000 } }), 20)
    expect(eventsOf(run, 'saucerCaptured')).toEqual([])
  })

  it('ejects the same way for the same seed', () => {
    const angle = (seed: number) => eventsOf(runTicks(gameWith({ ...rolling, seed }), 150), 'saucerEjected')[0]?.angle
    expect(angle(5)).toBe(angle(5))
    expect(angle(5)).not.toBe(angle(6))
  })
})
