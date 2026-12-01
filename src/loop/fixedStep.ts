import { TICK_SECONDS } from '../engine'

/** Fixed step clock: when it started and how many ticks it has played since. */
export type Clock = { originMs: number | null; ticksDone: number }

const MS_PER_TICK = TICK_SECONDS * 1000
const MAX_TICKS_PER_FRAME = 6
const EPSILON = 1e-6

/** A clock that starts on its next frame. */
export function resetClock(): Clock {
  return { originMs: null, ticksDone: 0 }
}

/** Ticks to play at `nowMs`, and how far the frame is into the next tick (alpha in [0, 1)). */
export function advanceClock(clock: Clock, nowMs: number): { clock: Clock; ticks: number; alpha: number } {
  if (clock.originMs === null) return { clock: { originMs: nowMs, ticksDone: 0 }, ticks: 0, alpha: 0 }
  let originMs = clock.originMs
  let ticks = Math.floor((nowMs - originMs) / MS_PER_TICK + EPSILON) - clock.ticksDone
  if (ticks > MAX_TICKS_PER_FRAME) {
    originMs += (ticks - MAX_TICKS_PER_FRAME) * MS_PER_TICK
    ticks = MAX_TICKS_PER_FRAME
  }
  const played = Math.max(0, ticks)
  const ticksDone = clock.ticksDone + played
  const alpha = Math.min(Math.max((nowMs - originMs) / MS_PER_TICK - ticksDone, 0), 1 - EPSILON)
  return { clock: { originMs, ticksDone }, ticks: played, alpha }
}
