import { describe, expect, it } from 'vitest'
import { advanceClock, resetClock, type Clock } from './fixedStep'

function frames(times: number[]): { ticks: number; alpha: number }[] {
  let clock: Clock = resetClock()
  return times.map((nowMs) => {
    const advance = advanceClock(clock, nowMs)
    clock = advance.clock
    return { ticks: advance.ticks, alpha: advance.alpha }
  })
}

describe('fixed step clock', () => {
  it('starts on its first frame without playing a tick', () => {
    expect(frames([1000])).toEqual([{ ticks: 0, alpha: 0 }])
  })

  it('plays 3 ticks after 50 ms, then interpolates', () => {
    const [, second, third] = frames([1000, 1050, 1060])
    expect(second).toEqual({ ticks: 3, alpha: 0 })
    expect(third?.ticks).toBe(0)
    expect(third?.alpha).toBeCloseTo(0.6, 6)
  })

  it('plays at most 6 ticks after a long pause and drops the rest', () => {
    const [, late, next] = frames([0, 1000, 1016.7])
    expect(late?.ticks).toBe(6)
    expect(next?.ticks).toBe(1)
  })

  it('keeps alpha in [0, 1)', () => {
    const times = Array.from({ length: 200 }, (_, index) => index * 7.3)
    for (const { alpha } of frames(times)) {
      expect(alpha).toBeGreaterThanOrEqual(0)
      expect(alpha).toBeLessThan(1)
    }
  })
})
