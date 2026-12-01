import { afterEach, describe, expect, it, vi } from 'vitest'
import type { HighScore } from './highScores'
import { createHighScores } from './useHighScores'

function fakeStorage(initial: Record<string, string> = {}, options: { quota?: boolean } = {}) {
  const values = new Map(Object.entries(initial))
  return {
    values,
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      if (options.quota && key !== 'pwnball:probe') throw new Error('QuotaExceededError')
      values.set(key, value)
    },
    removeItem: (key: string) => values.delete(key),
  }
}

function entry(score: number, name = 'neo'): HighScore {
  return { name, score, rank: 'Hacker', date: '2026-12-01T10:00:00.000Z' }
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('high scores', () => {
  it('loads the stored table and the last pseudo', () => {
    vi.stubGlobal('localStorage', fakeStorage({ 'pwnball:high-scores': JSON.stringify([entry(5000), entry(9000, 'top')]), 'pwnball:last-name': '"trinity"' }))
    const highScores = createHighScores()
    expect(highScores.scores.value.map((line) => line.name)).toEqual(['top', 'neo'])
    expect(highScores.best.value).toBe(9000)
    expect(highScores.lastName.value).toBe('trinity')
    expect(highScores.storageAvailable.value).toBe(true)
  })

  it('saves an entry, gives its place, remembers the pseudo and survives a reload', () => {
    const storage = fakeStorage()
    vi.stubGlobal('localStorage', storage)
    const highScores = createHighScores()
    expect(highScores.save(entry(123400, '  neo  '))).toBe(0)
    expect(highScores.lastName.value).toBe('neo')
    const reloaded = createHighScores()
    expect(reloaded.scores.value).toEqual([entry(123400)])
    expect(reloaded.lastName.value).toBe('neo')
  })

  it('refuses an empty pseudo', () => {
    vi.stubGlobal('localStorage', fakeStorage())
    expect(createHighScores().save(entry(1000, '   '))).toBeNull()
  })

  it('clears the table but keeps the last pseudo', () => {
    vi.stubGlobal('localStorage', fakeStorage({ 'pwnball:high-scores': JSON.stringify([entry(5000)]), 'pwnball:last-name': '"neo"' }))
    const highScores = createHighScores()
    highScores.clear()
    expect(highScores.scores.value).toEqual([])
    const reloaded = createHighScores()
    expect(reloaded.scores.value).toEqual([])
    expect(reloaded.lastName.value).toBe('neo')
  })

  it('keeps the table in memory when the storage is blocked or full', () => {
    vi.stubGlobal('localStorage', null)
    const blocked = createHighScores()
    expect(blocked.storageAvailable.value).toBe(false)
    expect(blocked.save(entry(4000))).toBe(0)
    expect(blocked.scores.value).toHaveLength(1)
    vi.stubGlobal('localStorage', fakeStorage({}, { quota: true }))
    const full = createHighScores()
    expect(full.save(entry(4000))).toBe(0)
    expect(full.scores.value).toHaveLength(1)
  })
})
