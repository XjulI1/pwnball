import { describe, expect, it } from 'vitest'
import { gameWith } from '../testing/builders'
import { eventsOf, runTicks } from '../testing/run'
import type { GameEvent } from '../types'
import { only, react, rulesGame } from '../testing/rules'

const enter = (lane: 'P' | 'W' | 'N'): GameEvent => ({ type: 'laneEntered', lane })
const press = (side: 'left' | 'right'): GameEvent => ({ type: 'flipperMoved', side, direction: 'up' })

describe('lit lanes and multiplier', () => {
  it('lights a top lane crossed by the ball', () => {
    const run = runTicks(gameWith({ ball: { x: 250, y: 90 }, velocity: { x: 0, y: 500 } }), 10)
    expect(run.state.rules.litLanes).toEqual({ P: false, W: true, N: false })
  })

  it('raises the multiplier and turns the lanes off when all three are lit', () => {
    const state = rulesGame()
    const events = react(state, [enter('P'), enter('W'), enter('N')])
    expect(only(events, 'multiplierRaised')).toEqual([{ type: 'multiplierRaised', multiplier: 2 }])
    expect(state.rules.litLanes).toEqual({ P: false, W: false, N: false })
  })

  it('stops at ×5', () => {
    const state = rulesGame({ multiplier: 5, litLanes: { P: true, W: true, N: false } })
    const events = react(state, [enter('N')])
    expect(state.rules.multiplier).toBe(5)
    expect(only(events, 'multiplierRaised')).toEqual([])
    expect(state.rules.litLanes).toEqual({ P: false, W: false, N: false })
  })

  it('shifts the lit lanes towards the flipper pressed', () => {
    const right = rulesGame({ litLanes: { P: true, W: false, N: false } })
    react(right, [press('right')])
    expect(right.rules.litLanes).toEqual({ P: false, W: true, N: false })
    const left = rulesGame({ litLanes: { P: true, W: false, N: false } })
    react(left, [press('left')])
    expect(left.rules.litLanes).toEqual({ P: false, W: false, N: true })
    const released = rulesGame({ litLanes: { P: true, W: false, N: false } })
    react(released, [{ type: 'flipperMoved', side: 'left', direction: 'down' }])
    expect(released.rules.litLanes.P).toBe(true)
  })
})

describe('end-of-ball bonus', () => {
  it.each<[GameEvent, number]>([
    [{ type: 'bumperHit', id: 'FW-1' }, 100],
    [{ type: 'laneEntered', lane: 'W' }, 500],
    [{ type: 'portDropped', id: '22' }, 1000],
    [{ type: 'orbitCompleted' }, 2000],
    [{ type: 'saucerCaptured' }, 5000],
  ])('adds to the bonus for %o', (event, bonus) => {
    const state = rulesGame({ intrusion: 4, progress: 0 })
    if (event.type === 'saucerCaptured') state.rules.intrusion = 0
    react(state, [event])
    expect(state.rules.bonus).toBe(bonus)
  })

  it('counts bonus × multiplier when the ball is lost', () => {
    const start = gameWith({ ball: { x: 243, y: 1070 }, velocity: { x: 0, y: 800 }, rules: { bonus: 12500, multiplier: 3 } })
    const run = runTicks(start, 2, undefined, (state) => state.phase === 'ballLost')
    expect(eventsOf(run, 'bonusCounted')).toEqual([{ type: 'bonusCounted', bonus: 12500, multiplier: 3, points: 37500 }])
    expect(run.state.score).toBe(37500)
  })

  it('starts the next ball with no bonus at ×1, the lit lanes kept', () => {
    const lost = gameWith({ phase: 'ballLost', phaseTicksLeft: 1, rules: { bonus: 4000, multiplier: 4, litLanes: { P: true, W: false, N: false } } })
    const { rules } = runTicks(lost, 1).state
    expect([rules.bonus, rules.multiplier, rules.litLanes.P]).toEqual([0, 1, true])
  })

  it('loses the bonus of a tilted ball', () => {
    const start = gameWith({ ball: { x: 243, y: 1070 }, velocity: { x: 0, y: 800 }, rules: { bonus: 8000, tilted: true } })
    const run = runTicks(start, 2, undefined, (state) => state.phase === 'ballLost')
    expect(eventsOf(run, 'bonusCounted')).toEqual([])
    expect(run.state.score).toBe(0)
  })
})
