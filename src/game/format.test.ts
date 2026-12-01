import { describe, expect, it } from 'vitest'
import { formatPoints, formatScore } from './format'

describe('score format', () => {
  it('separates thousands with no-break spaces', () => {
    expect(formatScore(0)).toBe('0')
    expect(formatScore(950)).toBe('950')
    expect(formatScore(1234500)).toBe('1 234 500')
    expect(formatPoints(5000)).toBe('+5 000')
  })
})
