import { describe, expect, it } from 'vitest'
import { createGame } from '../setup'
import { gameWith } from '../testing/builders'
import { eventsOf, runTicks } from '../testing/run'
import type { GameEvent } from '../types'
import { INTRUSIONS } from './catalog'
import { only, react, rulesGame } from '../testing/rules'

const MATCHING: GameEvent[] = [
  { type: 'laneEntered', lane: 'P' },
  { type: 'portBankCompleted' },
  { type: 'bumperHit', id: 'FW-2' },
  { type: 'orbitCompleted' },
  { type: 'saucerCaptured' },
]

describe('intrusions', () => {
  it('starts with Reconnaissance at 0 of 3', () => {
    const { rules } = createGame(1)
    expect([rules.intrusion, rules.progress, INTRUSIONS[0]?.name, INTRUSIONS[0]?.goal]).toEqual([0, 0, 'Reconnaissance', 3])
  })

  it('completes Reconnaissance after W, P and W, with its reward, a bonus and a new rank', () => {
    const state = rulesGame()
    const events = react(state, [
      { type: 'laneEntered', lane: 'W' },
      { type: 'laneEntered', lane: 'P' },
      { type: 'laneEntered', lane: 'W' },
    ])
    expect(only(events, 'intrusionCompleted')).toEqual([
      { type: 'intrusionCompleted', intrusion: 0, name: 'Reconnaissance', reward: 25000 },
    ])
    expect(only(events, 'rankReached')).toEqual([{ type: 'rankReached', rank: 1, name: 'Bidouilleur' }])
    expect(state.rules.bonus).toBe(3 * 500 + 10000)
    expect([state.rules.intrusion, state.rules.progress]).toEqual([1, 0])
  })

  it.each(INTRUSIONS.map((intrusion, index) => [intrusion.name, index] as const))('completes %s on its own objective', (_, index) => {
    const intrusion = INTRUSIONS[index]
    const event = MATCHING[index]
    if (!intrusion || !event) throw new Error('missing intrusion')
    const state = rulesGame({ intrusion: index, rank: index })
    const events = react(state, Array.from({ length: intrusion.goal }, () => event))
    expect(only(events, 'intrusionCompleted').map((entry) => entry.intrusion)).toEqual([index])
  })

  it('ignores events of another objective', () => {
    const state = rulesGame({ intrusion: 3 })
    react(state, [{ type: 'bumperHit', id: 'FW-1' }])
    expect(state.rules.progress).toBe(0)
  })

  it('keeps the progress from one ball to the next', () => {
    const lost = gameWith({ phase: 'ballLost', phaseTicksLeft: 1, rules: { intrusion: 2, progress: 12 } })
    const { rules } = runTicks(lost, 1).state
    expect([rules.intrusion, rules.progress]).toEqual([2, 12])
  })

  it('reaches Root with Backdoor and starts a second network with doubled rewards', () => {
    const state = rulesGame({ intrusion: 4, rank: 4 })
    const events = react(state, [{ type: 'saucerCaptured' }])
    expect(only(events, 'intrusionCompleted')[0]?.reward).toBe(150000)
    expect(only(events, 'rankReached')).toEqual([{ type: 'rankReached', rank: 5, name: 'Root' }])
    expect(only(events, 'networkStarted')).toEqual([{ type: 'networkStarted', network: 2 }])
    expect([state.rules.rank, state.rules.network, state.rules.intrusion]).toEqual([5, 2, 0])
    const next = react(state, [0, 1, 2].map(() => ({ type: 'laneEntered', lane: 'N' }) as GameEvent))
    expect(only(next, 'intrusionCompleted')[0]?.reward).toBe(50000)
    expect(only(next, 'rankReached')).toEqual([])
  })

  it('scores the reward through the points of the tick', () => {
    const start = gameWith({ ball: { x: 22, y: 540 }, velocity: { x: 0, y: -3000 }, rules: { intrusion: 3, progress: 1 } })
    const run = runTicks(start, 180)
    const awards = eventsOf(run, 'pointsAwarded')
    expect(awards).toContainEqual({ type: 'pointsAwarded', points: 100000, source: 'intrusion:4' })
  })
})
