import { describe, expect, it } from 'vitest'
import { MAX_BONUS_CLICKS, MAX_SPINNER_CLICKS, sequenceFor, TABLE_SOUNDS, type SoundId } from './catalog'
import { noteFrequency } from './notes'
import { scheduleBursts, scheduleSequence, sequenceDuration } from './schedule'

const ALL_SOUNDS: SoundId[] = [
  'flipperUp', 'flipperDown', 'launch', 'hit', 'bumper', 'slingshot', 'portDrop', 'portBank', 'portsReset', 'patch',
  'topLane', 'outlane', 'spinner', 'orbit', 'saucerCapture', 'saucerEject', 'ballLost', 'ballReady', 'gameOver',
  'gameStart', 'intrusion', 'rank', 'network', 'multiplier', 'skillShot', 'ballSaved', 'rollbackFire', 'rollbackLit',
  'extraBallLit', 'extraBallWon', 'shootAgain', 'tiltWarning', 'tilt', 'bonusCount',
]

describe('schedule', () => {
  it('places notes one after the other and bursts at their offset', () => {
    const sequence = {
      tempo: 600,
      voices: [[{ note: 'A4', beats: 1, wave: 'square' as const, volume: 0.1 }, { note: null, beats: 1, wave: 'sine' as const, volume: 0 }, { note: 'A5', beats: 2, wave: 'sine' as const, volume: 0.2 }]],
      bursts: [{ at: 1, beats: 2, filter: 'lowpass' as const, frequency: 800, volume: 0.5 }],
    }
    const tones = scheduleSequence(sequence, 1)
    expect(tones.map((tone) => tone.frequency)).toEqual([440, 880])
    expect(tones[1]?.start).toBeCloseTo(1.2, 9)
    expect(tones[1]?.duration).toBeCloseTo(0.2, 9)
    const [noise] = scheduleBursts(sequence, 1)
    expect(noise?.start).toBeCloseTo(1.1, 9)
    expect(noise).toMatchObject({ filter: 'lowpass', frequency: 800, volume: 0.5 })
    expect(sequenceDuration(sequence)).toBeCloseTo(0.4, 9)
  })
})

describe('catalog', () => {
  it('has a sequence for every sound, with something to play', () => {
    for (const sound of ALL_SOUNDS) {
      const sequence = sequenceFor(sound, 3)
      expect(scheduleSequence(sequence, 0).length + scheduleBursts(sequence, 0).length, sound).toBeGreaterThan(0)
    }
  })

  it('keeps the table sounds under 0.4 s and the jingles under 2 s', () => {
    for (const sound of ALL_SOUNDS) {
      const duration = sequenceDuration(sequenceFor(sound, sound === 'bonusCount' ? 20000 : 12))
      expect(duration, sound).toBeLessThan(TABLE_SOUNDS.includes(sound) ? 0.4 : 2)
    }
  })

  it('raises the multiplier sound at each step', () => {
    const firstNote = (multiplier: number) => scheduleSequence(sequenceFor('multiplier', multiplier), 0)[0]?.frequency ?? 0
    expect(firstNote(3)).toBeGreaterThan(firstNote(2))
    expect(firstNote(4)).toBeGreaterThan(firstNote(3))
    expect(firstNote(5)).toBeGreaterThan(firstNote(4))
  })

  it('clicks once per spinner turn and per 1 000 bonus points, up to a limit', () => {
    expect(scheduleSequence(sequenceFor('spinner', 6), 0)).toHaveLength(6)
    expect(scheduleSequence(sequenceFor('spinner', 40), 0)).toHaveLength(MAX_SPINNER_CLICKS)
    expect(scheduleSequence(sequenceFor('bonusCount', 7500), 0)).toHaveLength(7 + 1)
    expect(scheduleSequence(sequenceFor('bonusCount', 99000), 0)).toHaveLength(MAX_BONUS_CLICKS + 1)
    expect(noteFrequency('A4')).toBe(440)
  })
})
