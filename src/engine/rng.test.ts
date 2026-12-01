import { describe, expect, it } from 'vitest'
import { nextRandom, randomBetween, seedRng } from './rng'

function sequence(seed: number, count: number): number[] {
  let state = seedRng(seed)
  const values: number[] = []
  for (let index = 0; index < count; index += 1) {
    const draw = nextRandom(state)
    values.push(draw.value)
    state = draw.state
  }
  return values
}

describe('rng', () => {
  it('repeats the same sequence for the same seed', () => {
    expect(sequence(42, 20)).toEqual(sequence(42, 20))
  })

  it('gives different states for different seeds', () => {
    expect(seedRng(1)).not.toBe(seedRng(2))
    expect(sequence(1, 5)).not.toEqual(sequence(2, 5))
  })

  it('draws reals in [0, 1)', () => {
    for (const value of sequence(7, 1000)) {
      expect(value).toBeGreaterThanOrEqual(0)
      expect(value).toBeLessThan(1)
    }
  })

  it('draws a real within a requested interval', () => {
    let state = seedRng(3)
    for (let index = 0; index < 500; index += 1) {
      const draw = randomBetween(state, -4, 4)
      expect(draw.value).toBeGreaterThanOrEqual(-4)
      expect(draw.value).toBeLessThan(4)
      state = draw.state
    }
  })
})
