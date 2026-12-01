import { describe, expect, it } from 'vitest'
import { TABLE } from '../table/table'
import { gameWith } from '../testing/builders'
import { eventsOf, runTicks } from '../testing/run'
import { tick } from '../tick'
import type { GameInput, NudgeDirection } from '../types'

const NONE: GameInput = { left: false, right: false, launch: false }

function nudgeAt(ticks: number[], direction: NudgeDirection = 'up') {
  return (_: unknown, index: number): GameInput => (ticks.includes(index) ? { ...NONE, nudge: direction } : NONE)
}

describe('nudge', () => {
  const rolling = { ball: { x: 250, y: 600 }, velocity: { x: 0, y: 500 } }

  it.each<[NudgeDirection, 'vx' | 'vy', number]>([
    ['up', 'vy', -150],
    ['left', 'vx', -150],
    ['right', 'vx', 150],
  ])('pushes the ball %s by 150 mm/s', (direction, axis, change) => {
    const still = runTicks(gameWith(rolling), 1).state.ball
    const shaken = runTicks(gameWith(rolling), 1, { ...NONE, nudge: direction }).state.ball
    expect(shaken[axis] - still[axis]).toBeCloseTo(change, 0)
  })

  it('treats an input without a nudge as no nudge', () => {
    const state = gameWith(rolling)
    expect(tick(state, NONE)).toEqual(tick(state, { ...NONE, nudge: null }))
  })
})

describe('warnings and tilt', () => {
  it('warns twice and tilts on the third close nudge', () => {
    const run = runTicks(gameWith({ ball: { x: 250, y: 300 } }), 121, nudgeAt([1, 61, 121]))
    expect(eventsOf(run, 'tiltWarning').map((event) => event.warnings)).toEqual([1, 2])
    expect(eventsOf(run, 'tilt')).toHaveLength(1)
    expect(run.state.rules.tilted).toBe(true)
  })

  it('clears a warning after 4 s without nudge', () => {
    const run = runTicks(gameWith({ ball: { x: 250, y: 300 } }), 484, nudgeAt([1, 2, 483, 484]))
    expect(eventsOf(run, 'tilt')).toEqual([])
    expect(run.state.rules.warnings).toBe(2)
  })

  it('ignores nudges outside play and during a tilt', () => {
    const lost = runTicks(gameWith({ phase: 'ballLost', phaseTicksLeft: 60 }), 1, { ...NONE, nudge: 'up' })
    expect(eventsOf(lost, 'tiltWarning')).toEqual([])
    const tilted = runTicks(gameWith({ ball: { x: 250, y: 300 }, rules: { tilted: true } }), 1, { ...NONE, nudge: 'left' })
    expect(eventsOf(tilted, 'tiltWarning')).toEqual([])
    expect(tilted.state.ball.vx).toBe(0)
  })
})

describe('effects of a tilt', () => {
  it('keeps the flippers down without events', () => {
    const run = runTicks(gameWith({ ball: { x: 250, y: 300 }, rules: { tilted: true } }), 5, { ...NONE, right: true })
    expect(run.state.flippers.right.angle).toBe(TABLE.flippers.right.restAngle)
    expect(eventsOf(run, 'flipperMoved')).toEqual([])
  })

  it('scores nothing', () => {
    const run = runTicks(gameWith({ ball: { x: 305, y: 300 }, velocity: { x: 0, y: -500 }, rules: { tilted: true } }), 6)
    expect(eventsOf(run, 'bumperHit')).toHaveLength(1)
    expect(eventsOf(run, 'pointsAwarded')).toEqual([])
    expect(run.state.score).toBe(0)
  })

  it('ends with the ball: the next one starts without tilt or warning', () => {
    const run = runTicks(gameWith({ phase: 'ballLost', phaseTicksLeft: 1, rules: { tilted: true, warnings: 2 } }), 1)
    expect(run.state.phase).toBe('playing')
    expect(run.state.rules.tilted).toBe(false)
    expect(run.state.rules.warnings).toBe(0)
  })
})
