import { PORTS_RESET_TICKS } from '../elements/ports'
import type { GameEvent, GameState, RulesState } from '../types'
import { BONUS, EXTRA_BALL_INTRUSION, hitsTarget, INTRUSIONS, missionTarget, RANKS, STEP_REWARD } from './catalog'

function networkFactor(rules: RulesState): number {
  return 2 ** (rules.network - 1)
}

function completeIntrusion(rules: RulesState, events: GameEvent[]): void {
  const intrusion = INTRUSIONS[rules.intrusion]
  if (!intrusion) return
  events.push({ type: 'intrusionCompleted', intrusion: rules.intrusion, name: intrusion.name, reward: intrusion.reward * networkFactor(rules) })
  rules.bonus += BONUS.intrusion
  if (rules.rank < RANKS.length - 1) {
    rules.rank += 1
    events.push({ type: 'rankReached', rank: rules.rank, name: RANKS[rules.rank] ?? '' })
  }
  if (rules.intrusion === EXTRA_BALL_INTRUSION && !rules.extraBallLit) {
    rules.extraBallLit = true
    events.push({ type: 'extraBallLit' })
  }
  rules.progress = 0
  rules.intrusion += 1
  if (rules.intrusion < INTRUSIONS.length) return
  rules.intrusion = 0
  rules.network += 1
  events.push({ type: 'networkStarted', network: rules.network })
}

function prepareStep(state: GameState): void {
  const target = missionTarget(state.rules)
  if (target?.kind !== 'port' || state.ports[target.id] || state.portsResetTicks > 0) return
  state.portsResetTicks = PORTS_RESET_TICKS
}

/** Advances the intrusion in progress when an event reaches the target of its step, and completes it after its last step. */
export function advanceIntrusion(state: GameState, event: GameEvent, events: GameEvent[]): void {
  const { rules } = state
  const intrusion = INTRUSIONS[rules.intrusion]
  const target = missionTarget(rules)
  if (!intrusion || !target || !hitsTarget(event, target)) return
  rules.progress += 1
  if (rules.progress < intrusion.steps.length) {
    events.push({
      type: 'missionStep',
      intrusion: rules.intrusion,
      step: rules.progress,
      steps: intrusion.steps.length,
      reward: STEP_REWARD * networkFactor(rules),
    })
  } else {
    completeIntrusion(rules, events)
  }
  prepareStep(state)
}
