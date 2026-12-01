import type { GameEvent, RulesState } from '../types'
import { BONUS, EXTRA_BALL_INTRUSION, INTRUSIONS, RANKS } from './catalog'

/** Advances the intrusion in progress on a matching event, and completes it at its goal. */
export function advanceIntrusion(rules: RulesState, event: GameEvent, events: GameEvent[]): void {
  const intrusion = INTRUSIONS[rules.intrusion]
  if (!intrusion || !intrusion.advancedBy(event)) return
  rules.progress += 1
  if (rules.progress < intrusion.goal) return

  const reward = intrusion.reward * 2 ** (rules.network - 1)
  events.push({ type: 'intrusionCompleted', intrusion: rules.intrusion, name: intrusion.name, reward })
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
