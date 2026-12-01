import { tick, type GameEvent, type GameInput, type GameState } from '../engine'
import { advanceClock, resetClock } from './fixedStep'

/** An event and the tick that produced it. */
export type TimedEvent = { tick: number; event: GameEvent }

/** What a frame draws: the two last states and how far it is between them. */
export type Frame = { previous: GameState; current: GameState; alpha: number }

export type FrameDriverOptions = {
  initial: GameState
  readInput: () => GameInput
  onEvents?: (events: TimedEvent[]) => void
}

/** Plays the engine at 60 ticks per second from the frame times it is given. */
export type FrameDriver = {
  frame(nowMs: number): Frame
  pause(): void
  resume(): void
  reset(state: GameState): void
  readonly paused: boolean
  readonly current: GameState
}

/** Creates a frame driver around a game. */
export function createFrameDriver(options: FrameDriverOptions): FrameDriver {
  let clock = resetClock()
  let previous = options.initial
  let current = options.initial
  let alpha = 0
  let paused = false

  return {
    frame(nowMs) {
      if (paused) return { previous, current, alpha }
      const advance = advanceClock(clock, nowMs)
      clock = advance.clock
      const events: TimedEvent[] = []
      for (let index = 0; index < advance.ticks; index += 1) {
        const result = tick(current, options.readInput())
        previous = current
        current = result.state
        for (const event of result.events) events.push({ tick: current.tickCount, event })
      }
      if (events.length > 0) options.onEvents?.(events)
      alpha = advance.alpha
      return { previous, current, alpha }
    },
    pause() {
      paused = true
    },
    resume() {
      if (!paused) return
      paused = false
      clock = resetClock()
    },
    reset(state) {
      previous = state
      current = state
      alpha = 0
      clock = resetClock()
    },
    get paused() {
      return paused
    },
    get current() {
      return current
    },
  }
}
