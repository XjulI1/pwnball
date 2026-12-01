import { describe, expect, it } from 'vitest'
import { degToRad, radToDeg, secondsToTicks, SUBSTEP_SECONDS, SUBSTEPS, TICK_SECONDS, TICKS_PER_SECOND } from './units'

describe('units', () => {
  it('runs 60 ticks per second, each split into 10 substeps', () => {
    expect(TICKS_PER_SECOND).toBe(60)
    expect(SUBSTEPS).toBe(10)
    expect(TICK_SECONDS).toBeCloseTo(1 / 60, 12)
    expect(SUBSTEP_SECONDS).toBeCloseTo(1 / 600, 12)
  })

  it('converts seconds into ticks', () => {
    expect(secondsToTicks(1.5)).toBe(90)
    expect(secondsToTicks(2)).toBe(120)
    expect(secondsToTicks(1)).toBe(60)
  })

  it('converts degrees and radians', () => {
    expect(degToRad(180)).toBeCloseTo(Math.PI, 12)
    expect(radToDeg(Math.PI / 2)).toBeCloseTo(90, 12)
  })
})
