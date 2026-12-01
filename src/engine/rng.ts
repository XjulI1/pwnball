/** One draw of the generator and the state to keep for the next one. */
export type RandomDraw = { value: number; state: number }

/** Initial generator state for a game seed; distinct seeds give distinct states. */
export function seedRng(seed: number): number {
  return Math.imul((seed >>> 0) ^ 0x5bd1e995, 0x9e3779b1) >>> 0
}

/** Mulberry32 step: a real in [0, 1) and the next state. */
export function nextRandom(state: number): RandomDraw {
  const next = (state + 0x6d2b79f5) >>> 0
  let mixed = Math.imul(next ^ (next >>> 15), next | 1)
  mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61)
  return { value: ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296, state: next }
}

/** A real in [min, max) and the next state. */
export function randomBetween(state: number, min: number, max: number): RandomDraw {
  const draw = nextRandom(state)
  return { value: min + draw.value * (max - min), state: draw.state }
}
