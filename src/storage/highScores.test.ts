import { describe, expect, it } from 'vitest'
import { formatDate, insertHighScore, normalizeName, parseHighScores, qualifies, recordOf, type HighScore } from './highScores'

function line(score: number, name = 'neo'): HighScore {
  return { name, score, rank: 'Hacker', date: '2026-12-01T10:00:00.000Z' }
}

const tenLines = Array.from({ length: 10 }, (_, index) => line(140000 - index * 10000))

describe('qualifies', () => {
  it('lets a positive score into a table with room left', () => {
    expect(qualifies([line(9000), line(8000), line(7000), line(6000)], 1200)).toBe(true)
  })

  it('never lets a zero score in', () => {
    expect(qualifies([], 0)).toBe(false)
  })

  it('needs to beat the tenth line of a full table', () => {
    expect(tenLines[9]?.score).toBe(50000)
    expect(qualifies(tenLines, 50000)).toBe(false)
    expect(qualifies(tenLines, 50100)).toBe(true)
  })
})

describe('insertHighScore', () => {
  it('places a new entry under the equal scores', () => {
    const result = insertHighScore([line(90000, 'a'), line(80000, 'b'), line(70000, 'c')], line(80000, 'new'))
    expect(result.scores.map((entry) => entry.name)).toEqual(['a', 'b', 'new', 'c'])
    expect(result.place).toBe(2)
  })

  it('keeps ten lines, the old tenth leaving', () => {
    const result = insertHighScore(tenLines, line(65000, 'new'))
    expect(result.scores).toHaveLength(10)
    expect(result.scores.some((entry) => entry.score === 50000)).toBe(false)
    expect(result.place).toBe(8)
  })
})

describe('stored values', () => {
  it('normalizes a pseudo', () => {
    expect(normalizeName('  trinity  ')).toBe('trinity')
    expect(normalizeName('morpheus_the_great')).toBe('morpheus_t')
    expect(normalizeName('   ')).toBe('')
  })

  it('keeps only well-formed entries, best first, ten at most', () => {
    const stored = [line(1000, 'low'), { score: 5000, rank: 'Hacker', date: '2026-12-01' }, { ...line(3000), score: '3000' }, line(9000, 'top')]
    expect(parseHighScores(stored).map((entry) => entry.name)).toEqual(['top', 'low'])
    expect(parseHighScores([...tenLines, ...tenLines])).toHaveLength(10)
  })

  it('reads an unreadable value as an empty table', () => {
    expect(parseHighScores('{')).toEqual([])
    expect(parseHighScores(42)).toEqual([])
    expect(parseHighScores(null)).toEqual([])
  })

  it('writes dates in the short French format', () => {
    expect(formatDate('2026-12-01T10:00:00')).toBe('01/12/2026')
  })
})

describe('recordOf', () => {
  it('shows the best stored score until the current one beats it', () => {
    expect(recordOf([line(200000)], 35000)).toBe(200000)
    expect(recordOf([line(200000)], 201500)).toBe(201500)
    expect(recordOf([], 0)).toBe(0)
  })
})
