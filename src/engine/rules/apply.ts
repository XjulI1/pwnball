import type { GameEvent, GameState, RulesState, TopLaneId } from '../types'
import { BONUS, TOP_LANE_IDS } from './catalog'
import { fireRollback, markPatch, playSkillShot, startBallTimers, winExtraBall } from './chances'
import { advanceIntrusion } from './intrusions'
import { lightLane, shiftLanes } from './lanes'

function isTopLane(lane: string): lane is TopLaneId {
  return (TOP_LANE_IDS as readonly string[]).includes(lane)
}

function reactTo(state: GameState, event: GameEvent): GameEvent[] {
  const { rules } = state
  const produced: GameEvent[] = []
  switch (event.type) {
    case 'flipperMoved':
      if (event.direction === 'up') shiftLanes(rules, event.side)
      break
    case 'laneEntered':
      if (isTopLane(event.lane)) {
        rules.bonus += BONUS.topLane
        lightLane(rules, event.lane, produced)
        playSkillShot(rules, event.lane, produced)
      }
      if (event.lane === 'rollback') fireRollback(state, produced)
      break
    case 'patchHit':
      markPatch(rules, event.id, produced)
      break
    case 'shooterLaneExited':
      startBallTimers(rules)
      break
    case 'bumperHit':
      rules.bonus += BONUS.bumper
      break
    case 'portDropped':
      rules.bonus += BONUS.port
      break
    case 'orbitCompleted':
      rules.bonus += BONUS.orbit
      break
    case 'saucerCaptured':
      rules.bonus += BONUS.backdoor
      winExtraBall(rules, produced)
      break
    case 'ballLost':
      if (rules.bonus > 0) {
        produced.push({ type: 'bonusCounted', bonus: rules.bonus, multiplier: rules.multiplier, points: rules.bonus * rules.multiplier })
      }
      rules.bonus = 0
      break
    default:
      break
  }
  advanceIntrusion(rules, event, produced)
  return produced
}

/** Lets the rules react to the events of a tick; each rule event follows the event that caused it. */
export function applyRules(state: GameState, events: readonly GameEvent[]): GameEvent[] {
  if (state.rules.tilted) return [...events]
  return events.flatMap((event) => [event, ...reactTo(state, event)])
}

/** Counts down the skill shot delay and the shield, once per tick. */
export function countDownRules(rules: RulesState): void {
  if (rules.skillLane !== null && rules.skillTicksLeft !== null) {
    rules.skillTicksLeft -= 1
    if (rules.skillTicksLeft <= 0) rules.skillLane = null
  }
  if (rules.shieldTicksLeft !== null && rules.shieldTicksLeft > 0) rules.shieldTicksLeft -= 1
}
