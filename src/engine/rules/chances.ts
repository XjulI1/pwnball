import type { GameEvent, GameState, PatchId, RulesState, TopLaneId } from '../types'
import { BALL_SAVE_TICKS, ROLLBACK_SPEED, SKILL_SHOT_POINTS, SKILL_SHOT_TICKS } from './catalog'

/** Starts the skill shot delay and the shield on the first exit of the ball from the shooter lane. */
export function startBallTimers(rules: RulesState): void {
  if (rules.skillLane !== null && rules.skillTicksLeft === null) rules.skillTicksLeft = SKILL_SHOT_TICKS
  if (rules.shieldTicksLeft === null) rules.shieldTicksLeft = BALL_SAVE_TICKS
}

/** Plays the skill shot on the first top lane crossed: paid if it is the offered one. */
export function playSkillShot(rules: RulesState, lane: TopLaneId, events: GameEvent[]): void {
  if (rules.skillLane === null) return
  if (lane === rules.skillLane) events.push({ type: 'skillShotMade', points: SKILL_SHOT_POINTS })
  rules.skillLane = null
}

/** True while the shield would give a lost ball back. */
export function isShieldUp(rules: RulesState): boolean {
  return rules.shieldTicksLeft !== null && rules.shieldTicksLeft > 0 && !rules.tilted
}

/** Sends the ball back up from the left outlane when the rollback is lit. */
export function fireRollback(state: GameState, events: GameEvent[]): void {
  if (!state.rules.rollbackLit) return
  state.ball.vx = 0
  state.ball.vy = -ROLLBACK_SPEED
  state.rules.rollbackLit = false
  events.push({ type: 'rollbackFired' })
}

/** Marks a patch; both marked relight the rollback and clear the marks. */
export function markPatch(rules: RulesState, id: PatchId, events: GameEvent[]): void {
  rules.patches[id] = true
  if (!rules.patches.A || !rules.patches.B) return
  rules.patches = { A: false, B: false }
  if (rules.rollbackLit) return
  rules.rollbackLit = true
  events.push({ type: 'rollbackLit' })
}

/** Gives the lit extra ball at a capture by the backdoor, one at most in reserve. */
export function winExtraBall(rules: RulesState, events: GameEvent[]): void {
  if (!rules.extraBallLit) return
  rules.extraBallLit = false
  rules.extraBalls = 1
  events.push({ type: 'extraBallWon' })
}
