import { applyRules } from '../rules/apply'
import { createGame } from '../setup'
import type { GameEvent, GameState, RulesState } from '../types'

/** A new game whose rules start from the given values. */
export function rulesGame(rules: Partial<RulesState> = {}): GameState {
  const state = createGame(1)
  Object.assign(state.rules, rules)
  return state
}

/** Applies the rules to a run of events and returns the enriched list. */
export function react(state: GameState, events: GameEvent[]): GameEvent[] {
  return applyRules(state, events)
}

/** Events of one type from a list. */
export function only<T extends GameEvent['type']>(events: readonly GameEvent[], type: T): Extract<GameEvent, { type: T }>[] {
  return events.filter((event): event is Extract<GameEvent, { type: T }> => event.type === type)
}
