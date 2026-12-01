import type { GameEvent } from '../engine'
import type { TimedEvent } from '../loop/frameDriver'
import type { SoundId } from './catalog'

/** A sound to play, with its step (multiplier, spinner turns, bonus) and relative volume. */
export type SoundCue = { sound: SoundId; step?: number; volume?: number }

/** What the mapping remembers between frames: the tick of the last impact click. */
export type CueMemory = { lastHitTick: number | null }

const HIT_SPACING_TICKS = 3
const HIT_FLOOR_SPEED = 80
const HIT_CEILING_SPEED = 2000
const HIT_MIN_VOLUME = 0.15

const SIMPLE: Partial<Record<GameEvent['type'], SoundId>> = {
  ballLaunched: 'launch',
  bumperHit: 'bumper',
  slingshotHit: 'slingshot',
  portDropped: 'portDrop',
  portBankCompleted: 'portBank',
  portsReset: 'portsReset',
  patchHit: 'patch',
  serverHit: 'patch',
  orbitCompleted: 'orbit',
  saucerCaptured: 'saucerCapture',
  saucerEjected: 'saucerEject',
  ballLost: 'ballLost',
  ballReady: 'ballReady',
  gameOver: 'gameOver',
  intrusionCompleted: 'intrusion',
  rankReached: 'rank',
  networkStarted: 'network',
  skillShotMade: 'skillShot',
  ballSaved: 'ballSaved',
  rollbackFired: 'rollbackFire',
  rollbackLit: 'rollbackLit',
  extraBallLit: 'extraBallLit',
  extraBallWon: 'extraBallWon',
  shootAgain: 'shootAgain',
  tiltWarning: 'tiltWarning',
  tilt: 'tilt',
}

/** A memory with no impact heard yet, for a new game. */
export function newCueMemory(): CueMemory {
  return { lastHitTick: null }
}

/** Relative volume of an impact click for an impact speed in mm/s. */
export function hitVolume(speed: number): number {
  const share = (speed - HIT_FLOOR_SPEED) / (HIT_CEILING_SPEED - HIT_FLOOR_SPEED)
  return Math.min(1, Math.max(HIT_MIN_VOLUME, share))
}

function cueFor(event: GameEvent): SoundCue | null {
  const simple = SIMPLE[event.type]
  if (simple) return { sound: simple }
  switch (event.type) {
    case 'flipperMoved':
      return { sound: event.direction === 'up' ? 'flipperUp' : 'flipperDown' }
    case 'laneEntered':
      if (event.lane === 'P' || event.lane === 'W' || event.lane === 'N') return { sound: 'topLane' }
      return event.lane === 'leftOutlane' || event.lane === 'rightOutlane' ? { sound: 'outlane' } : null
    case 'spinnerSpun':
      return { sound: 'spinner', step: event.turns }
    case 'multiplierRaised':
      return { sound: 'multiplier', step: event.multiplier }
    case 'missionStep':
      return { sound: 'multiplier', step: event.step + 1 }
    case 'bonusCounted':
      return { sound: 'bonusCount', step: event.bonus }
    default:
      return null
  }
}

/** Sounds to play for the events of a frame, in order, with impact clicks spaced out. */
export function cuesFor(events: readonly TimedEvent[], memory: CueMemory): { cues: SoundCue[]; memory: CueMemory } {
  let lastHitTick = memory.lastHitTick
  const cues: SoundCue[] = []
  for (const { tick, event } of events) {
    if (event.type === 'wallHit') {
      if (lastHitTick !== null && tick - lastHitTick < HIT_SPACING_TICKS) continue
      lastHitTick = tick
      cues.push({ sound: 'hit', volume: hitVolume(event.speed) })
      continue
    }
    const cue = cueFor(event)
    if (cue) cues.push(cue)
  }
  return { cues, memory: { lastHitTick } }
}
