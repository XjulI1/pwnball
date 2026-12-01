/** Engine ticks per second of game time. */
export const TICKS_PER_SECOND = 60

/** Physics substeps simulated within each tick. */
export const SUBSTEPS = 10

/** Duration of one tick, in seconds. */
export const TICK_SECONDS = 1 / TICKS_PER_SECOND

/** Duration of one substep, in seconds. */
export const SUBSTEP_SECONDS = TICK_SECONDS / SUBSTEPS

/** Number of ticks lasting `seconds`. */
export function secondsToTicks(seconds: number): number {
  return Math.round(seconds * TICKS_PER_SECOND)
}

/** Degrees to radians. */
export function degToRad(degrees: number): number {
  return (degrees * Math.PI) / 180
}

/** Radians to degrees. */
export function radToDeg(radians: number): number {
  return (radians * 180) / Math.PI
}
