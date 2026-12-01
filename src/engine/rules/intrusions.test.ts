import { describe, expect, it } from 'vitest'
import { createGame } from '../setup'
import { gameWith } from '../testing/builders'
import { eventsOf, runTicks } from '../testing/run'
import type { GameEvent } from '../types'
import { INTRUSIONS, missionTarget, type MissionTarget } from './catalog'
import { only, react, rulesGame } from '../testing/rules'

function hitOf(target: MissionTarget): GameEvent {
  switch (target.kind) {
    case 'bumper':
      return { type: 'bumperHit', id: target.id }
    case 'port':
      return { type: 'portDropped', id: target.id }
    case 'patch':
      return { type: 'patchHit', id: target.id }
    case 'server':
      return { type: 'serverHit', id: target.id }
    case 'lane':
      return { type: 'laneEntered', lane: target.id }
    case 'orbit':
      return { type: 'orbitCompleted' }
    case 'backdoor':
      return { type: 'saucerCaptured' }
  }
}

const RECONNAISSANCE: GameEvent[] = [
  { type: 'laneEntered', lane: 'W' },
  { type: 'bumperHit', id: 'FW-3' },
  { type: 'serverHit', id: 'WEB' },
  { type: 'portDropped', id: '80' },
  { type: 'orbitCompleted' },
]

describe('intrusions in steps', () => {
  it('starts with Reconnaissance at step 0 of 5, aiming at the W lane', () => {
    const { rules } = createGame(1)
    expect([rules.intrusion, rules.progress, INTRUSIONS[0]?.name, INTRUSIONS[0]?.steps.length]).toEqual([0, 0, 'Reconnaissance', 5])
    expect(missionTarget(rules)).toEqual({ kind: 'lane', id: 'W' })
  })

  it('lists the steps of each intrusion in order, from 5 to 8 steps', () => {
    const tunnel = { kind: 'orbit' }
    expect(INTRUSIONS.map((intrusion) => [intrusion.name, intrusion.steps])).toEqual([
      [
        'Reconnaissance',
        [{ kind: 'lane', id: 'W' }, { kind: 'bumper', id: 'FW-3' }, { kind: 'server', id: 'WEB' }, { kind: 'port', id: '80' }, tunnel],
      ],
      [
        'Scan de ports',
        [
          { kind: 'port', id: '22' },
          { kind: 'server', id: 'DNS' },
          { kind: 'port', id: '80' },
          { kind: 'lane', id: 'P' },
          { kind: 'port', id: '443' },
          tunnel,
        ],
      ],
      [
        'Force brute',
        [
          { kind: 'bumper', id: 'FW-1' },
          { kind: 'server', id: 'DB' },
          { kind: 'bumper', id: 'FW-2' },
          { kind: 'patch', id: 'A' },
          { kind: 'bumper', id: 'FW-3' },
          { kind: 'backdoor' },
        ],
      ],
      [
        'Tunnel',
        [
          { kind: 'patch', id: 'A' },
          tunnel,
          { kind: 'lane', id: 'N' },
          { kind: 'server', id: 'WEB' },
          { kind: 'patch', id: 'B' },
          tunnel,
          { kind: 'port', id: '22' },
        ],
      ],
      [
        'Backdoor',
        [
          { kind: 'port', id: '443' },
          { kind: 'server', id: 'DB' },
          { kind: 'patch', id: 'B' },
          tunnel,
          { kind: 'lane', id: 'W' },
          { kind: 'server', id: 'DNS' },
          { kind: 'bumper', id: 'FW-2' },
          { kind: 'backdoor' },
        ],
      ],
    ])
  })

  it('never asks for the same target twice in a row', () => {
    for (const intrusion of INTRUSIONS) {
      intrusion.steps.slice(1).forEach((target, index) => expect(target).not.toEqual(intrusion.steps[index]))
    }
  })

  it('completes Reconnaissance through its five steps, with its reward, a bonus and a new rank', () => {
    const state = rulesGame()
    const events = react(state, RECONNAISSANCE)
    expect(only(events, 'missionStep').map((event) => [event.step, event.steps, event.reward])).toEqual([
      [1, 5, 5000],
      [2, 5, 5000],
      [3, 5, 5000],
      [4, 5, 5000],
    ])
    expect(only(events, 'intrusionCompleted')).toEqual([
      { type: 'intrusionCompleted', intrusion: 0, name: 'Reconnaissance', reward: 25000 },
    ])
    expect(only(events, 'rankReached')).toEqual([{ type: 'rankReached', rank: 1, name: 'Bidouilleur' }])
    expect(state.rules.bonus).toBe(500 + 100 + 1000 + 2000 + 10000)
    expect([state.rules.intrusion, state.rules.progress]).toEqual([1, 0])
    expect(missionTarget(state.rules)).toEqual({ kind: 'port', id: '22' })
  })

  it('ignores a target hit out of order', () => {
    const state = rulesGame()
    react(state, [{ type: 'bumperHit', id: 'FW-3' }, { type: 'portDropped', id: '80' }, { type: 'laneEntered', lane: 'P' }])
    expect(state.rules.progress).toBe(0)
    expect(missionTarget(state.rules)).toEqual({ kind: 'lane', id: 'W' })
  })

  it('ignores another firewall during Force brute', () => {
    const state = rulesGame({ intrusion: 2 })
    react(state, [{ type: 'bumperHit', id: 'FW-2' }])
    expect(state.rules.progress).toBe(0)
  })

  it.each(INTRUSIONS.map((intrusion, index) => [intrusion.name, index] as const))('completes %s through its own steps', (_, index) => {
    const intrusion = INTRUSIONS[index]
    if (!intrusion) throw new Error('missing intrusion')
    const state = rulesGame({ intrusion: index, rank: index })
    const events = react(state, intrusion.steps.map(hitOf))
    expect(only(events, 'missionStep')).toHaveLength(intrusion.steps.length - 1)
    expect(only(events, 'intrusionCompleted').map((entry) => entry.intrusion)).toEqual([index])
  })

  it('keeps the step from one ball to the next', () => {
    const lost = gameWith({ phase: 'ballLost', phaseTicksLeft: 1, rules: { intrusion: 3, progress: 2 } })
    const { rules } = runTicks(lost, 1).state
    expect([rules.intrusion, rules.progress]).toEqual([3, 2])
    expect(missionTarget(rules)).toEqual({ kind: 'lane', id: 'N' })
  })

  it.each([
    [1, 5000],
    [2, 10000],
  ])('pays a step through the points of the tick in network %i', (network, points) => {
    const start = gameWith({ ball: { x: 250, y: 90 }, velocity: { x: 0, y: 500 }, rules: { network } })
    const run = runTicks(start, 30, undefined, (_, events) => events.some((event) => event.type === 'missionStep'))
    expect(eventsOf(run, 'missionStep')).toEqual([{ type: 'missionStep', intrusion: 0, step: 1, steps: 5, reward: points }])
    expect(eventsOf(run, 'pointsAwarded')).toContainEqual({ type: 'pointsAwarded', points, source: 'step:1' })
  })

  it('raises the bank 1 s later when the next step aims at a port already down', () => {
    const state = gameWith({ ports: { '80': false }, rules: { intrusion: 1, progress: 1 } })
    const events = react(state, [{ type: 'serverHit', id: 'DNS' }])
    expect(only(events, 'missionStep')).toHaveLength(1)
    expect(missionTarget(state.rules)).toEqual({ kind: 'port', id: '80' })
    expect(state.portsResetTicks).toBe(60)
    const run = runTicks({ ...state, ports: { '22': false, '80': false, '443': true } }, 60)
    expect(eventsOf(run, 'portsReset')).toHaveLength(1)
    expect(run.state.ports).toEqual({ '22': true, '80': true, '443': true })
  })

  it('leaves the bank alone when the next step aims at a standing port', () => {
    const state = rulesGame({ progress: 2 })
    react(state, [{ type: 'serverHit', id: 'WEB' }])
    expect(missionTarget(state.rules)).toEqual({ kind: 'port', id: '80' })
    expect(state.portsResetTicks).toBe(0)
  })

  it('reaches Root with Backdoor and starts a second network with doubled rewards', () => {
    const state = rulesGame({ intrusion: 4, progress: 7, rank: 4 })
    const events = react(state, [{ type: 'saucerCaptured' }])
    expect(only(events, 'missionStep')).toEqual([])
    expect(only(events, 'intrusionCompleted')[0]?.reward).toBe(150000)
    expect(only(events, 'rankReached')).toEqual([{ type: 'rankReached', rank: 5, name: 'Root' }])
    expect(only(events, 'networkStarted')).toEqual([{ type: 'networkStarted', network: 2 }])
    expect([state.rules.rank, state.rules.network, state.rules.intrusion, state.rules.progress]).toEqual([5, 2, 0, 0])
    const next = react(state, RECONNAISSANCE)
    expect(only(next, 'intrusionCompleted')[0]?.reward).toBe(50000)
    expect(only(next, 'rankReached')).toEqual([])
  })

  it('scores the reward through the points of the tick', () => {
    const start = gameWith({ ball: { x: 22, y: 440 }, velocity: { x: 0, y: -3000 }, rules: { progress: 4 } })
    const run = runTicks(start, 180)
    const awards = eventsOf(run, 'pointsAwarded')
    expect(awards).toContainEqual({ type: 'pointsAwarded', points: 25000, source: 'intrusion:1' })
  })
})
