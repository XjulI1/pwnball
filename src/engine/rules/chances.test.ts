import { describe, expect, it } from 'vitest'
import { createGame } from '../setup'
import { gameWith } from '../testing/builders'
import { eventsOf, runTicks } from '../testing/run'
import type { GameEvent } from '../types'
import { countDownRules } from './apply'
import { only, react, rulesGame } from '../testing/rules'

const EXIT: GameEvent = { type: 'shooterLaneExited' }
const draining = { ball: { x: 243, y: 1070 }, velocity: { x: 0, y: 800 } }

function wait(state: ReturnType<typeof rulesGame>, ticks: number): void {
  for (let index = 0; index < ticks; index += 1) countDownRules(state.rules)
}

describe('skill shot', () => {
  it('offers the same lane for the same seed', () => {
    expect(createGame(12).rules.skillLane).toBe(createGame(12).rules.skillLane)
  })

  it('pays 50 000 when the offered lane is the first one crossed within 5 s', () => {
    const state = rulesGame({ skillLane: 'W' })
    react(state, [EXIT])
    wait(state, 120)
    const events = react(state, [{ type: 'laneEntered', lane: 'W' }])
    expect(only(events, 'skillShotMade')).toEqual([{ type: 'skillShotMade', points: 50000 }])
    expect(state.rules.skillLane).toBeNull()
  })

  it('pays nothing when another lane comes first', () => {
    const state = rulesGame({ skillLane: 'W' })
    const events = react(state, [EXIT, { type: 'laneEntered', lane: 'P' }, { type: 'laneEntered', lane: 'W' }])
    expect(only(events, 'skillShotMade')).toEqual([])
  })

  it('pays nothing 6 s after the exit', () => {
    const state = rulesGame({ skillLane: 'W' })
    react(state, [EXIT])
    wait(state, 360)
    expect(only(react(state, [{ type: 'laneEntered', lane: 'W' }]), 'skillShotMade')).toEqual([])
  })

  it('does not draw a lane for a saved ball, but does for the next ball', () => {
    const saved = runTicks(gameWith({ ...draining, rules: { skillLane: null, shieldTicksLeft: 300 } }), 3)
    expect(eventsOf(saved, 'ballSaved')).toHaveLength(1)
    expect(eventsOf(saved, 'skillShotOffered')).toEqual([])
    expect(saved.state.rules.skillLane).toBeNull()
    const next = runTicks(gameWith({ phase: 'ballLost', phaseTicksLeft: 1, rules: { skillLane: null } }), 1)
    expect(eventsOf(next, 'skillShotOffered')).toHaveLength(1)
    expect(next.state.rules.skillLane).not.toBeNull()
  })
})

describe('ball save', () => {
  it('starts with the first exit from the shooter lane', () => {
    const state = rulesGame()
    react(state, [EXIT])
    expect(state.rules.shieldTicksLeft).toBe(600)
    wait(state, 10)
    react(state, [EXIT])
    expect(state.rules.shieldTicksLeft).toBe(590)
  })

  it('gives the ball back on the plunger while the shield is up', () => {
    const run = runTicks(gameWith({ ...draining, rules: { shieldTicksLeft: 300 } }), 3)
    expect(eventsOf(run, 'ballSaved')).toHaveLength(1)
    expect(eventsOf(run, 'ballLost')).toEqual([])
    expect(run.state.phase).toBe('playing')
    expect(run.state.ballNumber).toBe(1)
    expect(run.state.ball).toEqual({ x: 503, y: 1016.5, vx: 0, vy: 0, heldTicks: 0, saucerArmed: true })
    expect(run.state.rules.shieldTicksLeft).toBe(0)
  })

  it('lets the ball go once the shield expired, was used, or during a tilt', () => {
    const state = rulesGame()
    react(state, [EXIT])
    wait(state, 660)
    expect(state.rules.shieldTicksLeft).toBe(0)
    for (const rules of [{ shieldTicksLeft: 0 }, { shieldTicksLeft: 300, tilted: true }]) {
      const run = runTicks(gameWith({ ...draining, rules }), 3)
      expect(eventsOf(run, 'ballLost')).toHaveLength(1)
    }
  })
})

describe('rollback', () => {
  const outlane = { ball: { x: 22, y: 760 }, velocity: { x: 0, y: 300 } }

  it('sends the ball back up when lit, then goes dark', () => {
    const run = runTicks(gameWith(outlane), 120)
    expect(eventsOf(run, 'rollbackFired')).toHaveLength(1)
    const fired = run.log.find((entry) => entry.event.type === 'rollbackFired')?.tick ?? 0
    expect(run.trace.slice(fired, fired + 60).some((ball) => ball.y < 700)).toBe(true)
    expect(eventsOf(run, 'ballLost')).toEqual([])
    expect(run.state.rules.rollbackLit).toBe(false)
  })

  it('lets the ball drain when dark or during a tilt', () => {
    for (const rules of [{ rollbackLit: false }, { tilted: true }]) {
      const run = runTicks(gameWith({ ...outlane, rules }), 120, undefined, (state) => state.phase === 'ballLost')
      expect(run.state.phase).toBe('ballLost')
    }
  })

  it('lights again once both patches are hit, clearing the marks', () => {
    const state = rulesGame({ rollbackLit: false })
    const events = react(state, [
      { type: 'patchHit', id: 'A' },
      { type: 'patchHit', id: 'A' },
      { type: 'patchHit', id: 'B' },
    ])
    expect(only(events, 'rollbackLit')).toHaveLength(1)
    expect(state.rules.rollbackLit).toBe(true)
    expect(state.rules.patches).toEqual({ A: false, B: false })
  })

  it('keeps its state and the marks from one ball to the next', () => {
    const lost = gameWith({ phase: 'ballLost', phaseTicksLeft: 1, rules: { rollbackLit: false, patches: { A: true, B: false } } })
    const { rules } = runTicks(lost, 1).state
    expect([rules.rollbackLit, rules.patches.A]).toEqual([false, true])
  })
})

describe('extra ball', () => {
  it('is lit by Force brute', () => {
    const state = rulesGame({ intrusion: 2, progress: 19, rank: 2 })
    expect(only(react(state, [{ type: 'bumperHit', id: 'FW-3' }]), 'extraBallLit')).toHaveLength(1)
    expect(state.rules.extraBallLit).toBe(true)
  })

  it('is won at the next capture, one at most in reserve', () => {
    const state = rulesGame({ extraBallLit: true })
    expect(only(react(state, [{ type: 'saucerCaptured' }]), 'extraBallWon')).toHaveLength(1)
    expect([state.rules.extraBalls, state.rules.extraBallLit]).toEqual([1, false])
    state.rules.extraBallLit = true
    react(state, [{ type: 'saucerCaptured' }])
    expect(state.rules.extraBalls).toBe(1)
  })

  it('replays ball 3 instead of ending the game', () => {
    const lost = gameWith({ phase: 'ballLost', phaseTicksLeft: 120, ballNumber: 3, rules: { extraBalls: 1 } })
    const run = runTicks(lost, 120)
    expect(run.state.phase).toBe('playing')
    expect(run.state.ballNumber).toBe(3)
    expect(run.state.rules.extraBalls).toBe(0)
    expect(eventsOf(run, 'shootAgain')).toHaveLength(1)
    expect(eventsOf(run, 'ballReady')).toEqual([{ type: 'ballReady', ballNumber: 3 }])
    expect(eventsOf(run, 'gameOver')).toEqual([])
  })
})
