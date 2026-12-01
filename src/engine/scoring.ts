import type { GameEvent, GameState, ScoreSource } from './types'

/** Base points of each table element, from `docs/jeu.md`. */
export const POINTS = {
  bumper: 1000,
  slingshot: 100,
  topLane: 2500,
  port: 5000,
  portBank: 25000,
  patch: 3000,
  server: 3000,
  spinnerTurn: 250,
  orbit: 10000,
  backdoor: 15000,
  inlane: 1000,
  outlane: 5000,
} as const

type Award = { points: number; source: ScoreSource }

function awardFor(event: GameEvent): Award | null {
  switch (event.type) {
    case 'bumperHit':
      return { points: POINTS.bumper, source: event.id }
    case 'slingshotHit':
      return { points: POINTS.slingshot, source: `sling:${event.side}` }
    case 'portDropped':
      return { points: POINTS.port, source: `port:${event.id}` }
    case 'portBankCompleted':
      return { points: POINTS.portBank, source: 'portBank' }
    case 'patchHit':
      return { points: POINTS.patch, source: `patch:${event.id}` }
    case 'serverHit':
      return { points: POINTS.server, source: `server:${event.id}` }
    case 'spinnerSpun':
      return { points: POINTS.spinnerTurn * event.turns, source: 'spinner' }
    case 'orbitCompleted':
      return { points: POINTS.orbit, source: 'orbit' }
    case 'saucerCaptured':
      return { points: POINTS.backdoor, source: 'backdoor' }
    case 'laneEntered':
      return laneAward(event.lane)
    case 'missionStep':
      return { points: event.reward, source: `step:${event.intrusion + 1}` }
    case 'intrusionCompleted':
      return { points: event.reward, source: `intrusion:${event.intrusion + 1}` }
    case 'skillShotMade':
      return { points: event.points, source: 'skillShot' }
    case 'bonusCounted':
      return { points: event.points, source: 'bonus' }
    default:
      return null
  }
}

function laneAward(lane: Extract<GameEvent, { type: 'laneEntered' }>['lane']): Award | null {
  switch (lane) {
    case 'P':
    case 'W':
    case 'N':
      return { points: POINTS.topLane, source: lane }
    case 'leftInlane':
    case 'rightInlane':
      return { points: POINTS.inlane, source: lane }
    case 'leftOutlane':
    case 'rightOutlane':
      return { points: POINTS.outlane, source: lane }
    case 'rollback':
      return null
  }
}

/** Adds the base points of `events` to the score; returns the events with a `pointsAwarded` after each gain. */
export function awardPoints(state: GameState, events: readonly GameEvent[]): GameEvent[] {
  if (state.rules.tilted) return [...events]
  return events.flatMap((event) => {
    const award = awardFor(event)
    if (!award) return [event]
    state.score += award.points
    return [event, { type: 'pointsAwarded', ...award }]
  })
}
