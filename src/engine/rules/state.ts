import { nextRandom } from '../rng'
import type { RulesState, TopLaneId } from '../types'
import { TOP_LANE_IDS } from './catalog'

/** Draws the top lane offered for the skill shot, and the next generator state. */
export function drawSkillLane(rngState: number): { lane: TopLaneId; rngState: number } {
  const draw = nextRandom(rngState)
  const lane = TOP_LANE_IDS[Math.floor(draw.value * TOP_LANE_IDS.length)] ?? 'W'
  return { lane, rngState: draw.state }
}

/** Rules at the start of a game. */
export function initialRules(skillLane: TopLaneId): RulesState {
  return {
    rank: 0,
    network: 1,
    intrusion: 0,
    progress: 0,
    litLanes: { P: false, W: false, N: false },
    multiplier: 1,
    bonus: 0,
    skillLane,
    skillTicksLeft: null,
    shieldTicksLeft: null,
    rollbackLit: true,
    patches: { A: false, B: false },
    extraBallLit: false,
    extraBalls: 0,
    warnings: 0,
    warningTicks: 0,
    tilted: false,
  }
}

/** Rules for a new ball: what belongs to the ball starts afresh, the rest is kept. */
export function rulesForNewBall(rules: RulesState, skillLane: TopLaneId): RulesState {
  return {
    ...rules,
    multiplier: 1,
    bonus: 0,
    skillLane,
    skillTicksLeft: null,
    shieldTicksLeft: null,
    warnings: 0,
    warningTicks: 0,
    tilted: false,
  }
}
