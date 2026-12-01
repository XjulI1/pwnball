import { describe, expect, it } from 'vitest'
import type { GameEvent } from '../engine'
import type { TimedEvent } from '../loop/frameDriver'
import { cuesFor, hitVolume, newCueMemory } from './cues'

function at(tick: number, event: GameEvent): TimedEvent {
  return { tick, event }
}

function soundsOf(events: GameEvent[]): string[] {
  return cuesFor(events.map((event) => at(1, event)), newCueMemory()).cues.map((cue) => cue.sound)
}

describe('cues', () => {
  it.each<[GameEvent, string]>([
    [{ type: 'flipperMoved', side: 'left', direction: 'up' }, 'flipperUp'],
    [{ type: 'flipperMoved', side: 'right', direction: 'down' }, 'flipperDown'],
    [{ type: 'ballLaunched', speed: 2000 }, 'launch'],
    [{ type: 'bumperHit', id: 'FW-1' }, 'bumper'],
    [{ type: 'slingshotHit', side: 'left' }, 'slingshot'],
    [{ type: 'portDropped', id: '80' }, 'portDrop'],
    [{ type: 'portBankCompleted' }, 'portBank'],
    [{ type: 'portsReset' }, 'portsReset'],
    [{ type: 'patchHit', id: 'A' }, 'patch'],
    [{ type: 'serverHit', id: 'WEB' }, 'patch'],
    [{ type: 'laneEntered', lane: 'W' }, 'topLane'],
    [{ type: 'laneEntered', lane: 'rightOutlane' }, 'outlane'],
    [{ type: 'spinnerSpun', turns: 6 }, 'spinner'],
    [{ type: 'orbitCompleted' }, 'orbit'],
    [{ type: 'saucerCaptured' }, 'saucerCapture'],
    [{ type: 'saucerEjected', angle: 1 }, 'saucerEject'],
    [{ type: 'ballLost', ballNumber: 1 }, 'ballLost'],
    [{ type: 'ballReady', ballNumber: 2 }, 'ballReady'],
    [{ type: 'gameOver', score: 0 }, 'gameOver'],
    [{ type: 'missionStep', intrusion: 0, step: 1, steps: 3, reward: 5000 }, 'multiplier'],
    [{ type: 'intrusionCompleted', intrusion: 0, name: 'Reconnaissance', reward: 25000 }, 'intrusion'],
    [{ type: 'rankReached', rank: 1, name: 'Bidouilleur' }, 'rank'],
    [{ type: 'networkStarted', network: 2 }, 'network'],
    [{ type: 'multiplierRaised', multiplier: 3 }, 'multiplier'],
    [{ type: 'skillShotMade', points: 50000 }, 'skillShot'],
    [{ type: 'ballSaved' }, 'ballSaved'],
    [{ type: 'rollbackFired' }, 'rollbackFire'],
    [{ type: 'rollbackLit' }, 'rollbackLit'],
    [{ type: 'extraBallLit' }, 'extraBallLit'],
    [{ type: 'extraBallWon' }, 'extraBallWon'],
    [{ type: 'shootAgain' }, 'shootAgain'],
    [{ type: 'tiltWarning', warnings: 1 }, 'tiltWarning'],
    [{ type: 'tilt' }, 'tilt'],
    [{ type: 'bonusCounted', bonus: 5000, multiplier: 2, points: 10000 }, 'bonusCount'],
  ])('plays a sound for %o', (event, sound) => {
    expect(soundsOf([event])).toEqual([sound])
  })

  it.each<GameEvent>([
    { type: 'pointsAwarded', points: 1000, source: 'FW-1' },
    { type: 'shooterLaneExited' },
    { type: 'laneLit', lane: 'P' },
    { type: 'skillShotOffered', lane: 'W' },
    { type: 'laneEntered', lane: 'leftInlane' },
    { type: 'laneEntered', lane: 'rollback' },
  ])('stays silent for %o', (event) => {
    expect(soundsOf([event])).toEqual([])
  })

  it('keeps the order of the events', () => {
    expect(soundsOf([{ type: 'bumperHit', id: 'FW-1' }, { type: 'pointsAwarded', points: 1000, source: 'FW-1' }, { type: 'tilt' }])).toEqual([
      'bumper',
      'tilt',
    ])
  })

  it('passes the step of the multiplier, the spinner and the bonus', () => {
    const { cues } = cuesFor(
      [
        at(1, { type: 'multiplierRaised', multiplier: 4 }),
        at(1, { type: 'spinnerSpun', turns: 6 }),
        at(1, { type: 'bonusCounted', bonus: 7000, multiplier: 1, points: 7000 }),
      ],
      newCueMemory(),
    )
    expect(cues.map((cue) => cue.step)).toEqual([4, 6, 7000])
  })
})

describe('impact clicks', () => {
  it('scales the volume with the impact speed between a floor and a ceiling', () => {
    expect(hitVolume(2000)).toBe(1)
    expect(hitVolume(5000)).toBe(1)
    expect(hitVolume(80)).toBe(0.15)
    expect(hitVolume(300)).toBeLessThan(hitVolume(2000))
  })

  it('plays two impacts 4 ticks apart, the second softer', () => {
    const { cues } = cuesFor(
      [at(10, { type: 'wallHit', material: 'rail', speed: 2000 }), at(14, { type: 'wallHit', material: 'rail', speed: 300 })],
      newCueMemory(),
    )
    expect(cues).toHaveLength(2)
    expect(cues[1]?.volume ?? 0).toBeLessThan(cues[0]?.volume ?? 0)
  })

  it('plays one click for three impacts on two ticks, across frames too', () => {
    const first = cuesFor([at(20, { type: 'wallHit', material: 'rail', speed: 900 }), at(20, { type: 'wallHit', material: 'flipper', speed: 900 })], newCueMemory())
    const second = cuesFor([at(21, { type: 'wallHit', material: 'target', speed: 900 })], first.memory)
    expect(first.cues.length + second.cues.length).toBe(1)
    expect(newCueMemory()).toEqual({ lastHitTick: null })
  })

  it('plays the multiplier one step higher at each step of an intrusion', () => {
    const { cues } = cuesFor([at(1, { type: 'missionStep', intrusion: 3, step: 2, steps: 4, reward: 5000 })], newCueMemory())
    expect(cues).toEqual([{ sound: 'multiplier', step: 3 }])
  })
})
