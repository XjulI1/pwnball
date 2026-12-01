import type { FlipperSide, GameEvent, RulesState, TopLaneId } from '../types'
import { MAX_MULTIPLIER, TOP_LANE_IDS } from './catalog'

/** Lights a crossed top lane; three lit lanes raise the multiplier and go dark. */
export function lightLane(rules: RulesState, lane: TopLaneId, events: GameEvent[]): void {
  if (!rules.litLanes[lane]) {
    rules.litLanes[lane] = true
    events.push({ type: 'laneLit', lane })
  }
  if (!TOP_LANE_IDS.every((id) => rules.litLanes[id])) return
  rules.litLanes = { P: false, W: false, N: false }
  if (rules.multiplier >= MAX_MULTIPLIER) return
  rules.multiplier += 1
  events.push({ type: 'multiplierRaised', multiplier: rules.multiplier })
}

/** Moves every lit lane one step towards the side of the flipper pressed, wrapping round. */
export function shiftLanes(rules: RulesState, side: FlipperSide): void {
  const step = side === 'right' ? 1 : -1
  const count = TOP_LANE_IDS.length
  const shifted = { P: false, W: false, N: false }
  TOP_LANE_IDS.forEach((lane, index) => {
    const target = TOP_LANE_IDS[(index + step + count) % count]
    if (rules.litLanes[lane] && target) shifted[target] = true
  })
  rules.litLanes = shifted
}
