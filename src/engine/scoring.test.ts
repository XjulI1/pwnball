import { describe, expect, it } from 'vitest'
import { awardPoints } from './scoring'
import { createGame } from './setup'
import { gameWith } from './testing/builders'
import { eventsOf, runTicks } from './testing/run'
import type { GameEvent } from './types'

function gain(event: GameEvent): number {
  const state = createGame(1)
  awardPoints(state, [event])
  return state.score
}

describe('base points', () => {
  it.each<[GameEvent, number]>([
    [{ type: 'bumperHit', id: 'FW-1' }, 1000],
    [{ type: 'slingshotHit', side: 'left' }, 100],
    [{ type: 'laneEntered', lane: 'W' }, 2500],
    [{ type: 'portDropped', id: '22' }, 5000],
    [{ type: 'portBankCompleted' }, 25000],
    [{ type: 'patchHit', id: 'A' }, 3000],
    [{ type: 'serverHit', id: 'DNS' }, 3000],
    [{ type: 'spinnerSpun', turns: 6 }, 1500],
    [{ type: 'orbitCompleted' }, 10000],
    [{ type: 'saucerCaptured' }, 15000],
    [{ type: 'laneEntered', lane: 'leftInlane' }, 1000],
    [{ type: 'laneEntered', lane: 'rightOutlane' }, 5000],
    [{ type: 'laneEntered', lane: 'rollback' }, 0],
    [{ type: 'wallHit', material: 'rail', speed: 500 }, 0],
  ])('scores %o', (event, points) => {
    expect(gain(event)).toBe(points)
  })

  it('announces every gain right after the event that earned it', () => {
    const state = createGame(1)
    const events = awardPoints(state, [{ type: 'bumperHit', id: 'FW-2' }, { type: 'wallHit', material: 'rail', speed: 200 }])
    expect(events).toEqual([
      { type: 'bumperHit', id: 'FW-2' },
      { type: 'pointsAwarded', points: 1000, source: 'FW-2' },
      { type: 'wallHit', material: 'rail', speed: 200 },
    ])
  })
})

describe('points on the table', () => {
  it('scores 30 000 for the last port of the bank', () => {
    const start = gameWith({ ball: { x: 439.5, y: 550 }, velocity: { x: 800, y: 0 }, ports: { '22': false, '80': false } })
    expect(runTicks(start, 1).state.score).toBe(30000)
  })

  it('announces 1 000 points for FW-2', () => {
    const run = runTicks(gameWith({ ball: { x: 305, y: 300 }, velocity: { x: 0, y: -500 } }), 6)
    expect(eventsOf(run, 'pointsAwarded')).toEqual([{ type: 'pointsAwarded', points: 1000, source: 'FW-2' }])
    expect(run.state.score).toBe(1000)
  })
})
