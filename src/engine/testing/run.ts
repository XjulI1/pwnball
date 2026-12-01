import { tick } from '../tick'
import type { Ball, GameEvent, GameInput, GameState } from '../types'

export const NO_INPUT: GameInput = { left: false, right: false, launch: false }

export type InputSource = GameInput | ((state: GameState, tickIndex: number) => GameInput)

export type LoggedEvent = { tick: number; event: GameEvent }

/** Outcome of a run: final state, events in order (with their tick, from 1), and the ball after each tick. */
export type Run = { state: GameState; events: GameEvent[]; log: LoggedEvent[]; trace: Ball[]; ticks: number }

/** Applies up to `ticks` ticks, stopping early once `until` holds after a tick. */
export function runTicks(
  start: GameState,
  ticks: number,
  input: InputSource = NO_INPUT,
  until?: (state: GameState, events: GameEvent[]) => boolean,
): Run {
  let state = start
  const events: GameEvent[] = []
  const log: LoggedEvent[] = []
  const trace: Ball[] = []
  let done = 0
  while (done < ticks) {
    const buttons = typeof input === 'function' ? input(state, done + 1) : input
    const result = tick(state, buttons)
    done += 1
    state = result.state
    for (const event of result.events) {
      events.push(event)
      log.push({ tick: done, event })
    }
    trace.push({ ...state.ball })
    if (until?.(state, result.events)) break
  }
  return { state, events, log, trace, ticks: done }
}

/** Events of one type from a run. */
export function eventsOf<T extends GameEvent['type']>(run: Run, type: T): Extract<GameEvent, { type: T }>[] {
  return run.events.filter((event): event is Extract<GameEvent, { type: T }> => event.type === type)
}

/** Ticks (from 1) at which events of one type happened. */
export function ticksOf(run: Run, type: GameEvent['type']): number[] {
  return run.log.filter((entry) => entry.event.type === type).map((entry) => entry.tick)
}
