/** Every sound of the game. */
export type SoundId =
  | 'flipperUp'
  | 'flipperDown'
  | 'launch'
  | 'hit'
  | 'bumper'
  | 'slingshot'
  | 'portDrop'
  | 'portBank'
  | 'portsReset'
  | 'patch'
  | 'topLane'
  | 'outlane'
  | 'spinner'
  | 'orbit'
  | 'saucerCapture'
  | 'saucerEject'
  | 'ballLost'
  | 'ballReady'
  | 'gameOver'
  | 'gameStart'
  | 'intrusion'
  | 'rank'
  | 'network'
  | 'multiplier'
  | 'skillShot'
  | 'ballSaved'
  | 'rollbackFire'
  | 'rollbackLit'
  | 'extraBallLit'
  | 'extraBallWon'
  | 'shootAgain'
  | 'tiltWarning'
  | 'tilt'
  | 'bonusCount'

/** A note, or a silence when `note` is null, lasting `beats` beats of its sequence. */
export type Tone = {
  note: string | null
  slideTo?: string
  beats: number
  wave: OscillatorType
  volume: number
  detune?: number
}

/** A burst of filtered white noise starting `at` beats into its sequence. */
export type Burst = { at: number; beats: number; filter: BiquadFilterType; frequency: number; volume: number }

/** Voices played together at a tempo in beats per minute, with optional noise bursts. */
export type Sequence = { tempo: number; voices: readonly (readonly Tone[])[]; bursts?: readonly Burst[] }

/** Sounds heard on every contact of the ball, kept under 0.4 s. */
export const TABLE_SOUNDS: readonly SoundId[] = [
  'flipperUp',
  'flipperDown',
  'launch',
  'hit',
  'bumper',
  'slingshot',
  'portDrop',
  'portsReset',
  'patch',
  'topLane',
  'outlane',
  'spinner',
  'orbit',
  'saucerCapture',
  'saucerEject',
  'ballReady',
  'rollbackFire',
  'multiplier',
]

/** Highest number of clicks of the spinner and of the bonus count. */
export const MAX_SPINNER_CLICKS = 12
export const MAX_BONUS_CLICKS = 20

const BEAT = 1200
const MULTIPLIER_NOTES: Record<number, [string, string]> = {
  2: ['C5', 'G5'],
  3: ['E5', 'B5'],
  4: ['G5', 'D6'],
  5: ['C6', 'G6'],
}

function tone(note: string | null, beats: number, wave: OscillatorType, volume: number, extra: Partial<Tone> = {}): Tone {
  return { note, beats, wave, volume, ...extra }
}

function rest(beats: number): Tone {
  return tone(null, beats, 'sine', 0)
}

function run(notes: readonly string[], beats: number, wave: OscillatorType, volume: number): Tone[] {
  return notes.map((note) => tone(note, beats, wave, volume))
}

function burst(beats: number, filter: BiquadFilterType, frequency: number, volume: number, at = 0): Burst {
  return { at, beats, filter, frequency, volume }
}

/** Fixed sounds, in beats of 50 ms (tempo 1 200). */
export const CATALOG: Readonly<Record<Exclude<SoundId, 'multiplier' | 'spinner' | 'bonusCount'>, Sequence>> = {
  flipperUp: {
    tempo: BEAT,
    voices: [[tone('C3', 0.6, 'square', 0.12, { slideTo: 'G2' })]],
    bursts: [burst(0.8, 'lowpass', 900, 0.55)],
  },
  flipperDown: { tempo: BEAT, voices: [], bursts: [burst(0.6, 'lowpass', 600, 0.25)] },
  launch: {
    tempo: BEAT,
    voices: [[tone('C3', 3, 'sawtooth', 0.07, { slideTo: 'C5' })]],
    bursts: [burst(2.4, 'bandpass', 1200, 0.4)],
  },
  hit: { tempo: BEAT, voices: [], bursts: [burst(0.3, 'highpass', 2500, 0.4)] },
  bumper: {
    tempo: BEAT,
    voices: [[tone('A5', 1.6, 'square', 0.16, { slideTo: 'A3' })]],
    bursts: [burst(0.8, 'lowpass', 1500, 0.4)],
  },
  slingshot: {
    tempo: BEAT,
    voices: [[tone('E5', 0.8, 'square', 0.1, { slideTo: 'B4' })]],
    bursts: [burst(0.6, 'bandpass', 2000, 0.45)],
  },
  portDrop: {
    tempo: BEAT,
    voices: [[tone('G4', 1.6, 'triangle', 0.16, { slideTo: 'C4' })]],
    bursts: [burst(1.2, 'lowpass', 500, 0.55)],
  },
  portBank: {
    tempo: BEAT,
    voices: [
      [...run(['C5', 'E5', 'G5', 'C6', 'E6', 'G6'], 1.2, 'square', 0.11), tone('C7', 3, 'square', 0.1)],
      [rest(0.6), ...run(['G4', 'C5', 'E5', 'G5'], 1.8, 'triangle', 0.08)],
    ],
  },
  portsReset: {
    tempo: BEAT,
    voices: [[tone('C6', 3, 'triangle', 0.09, { slideTo: 'C5' })]],
    bursts: [burst(0.8, 'lowpass', 700, 0.3, 2)],
  },
  patch: { tempo: BEAT, voices: [run(['B5', 'E6'], 1, 'square', 0.11)] },
  topLane: { tempo: BEAT, voices: [[tone('E6', 1, 'sine', 0.16), tone('B6', 1.4, 'sine', 0.14)]] },
  outlane: { tempo: BEAT, voices: [[tone('D3', 5, 'sawtooth', 0.1, { slideTo: 'A2' })]] },
  orbit: {
    tempo: BEAT,
    voices: [[tone('C4', 5, 'sawtooth', 0.07, { slideTo: 'C6' })], [rest(2), tone('G5', 3, 'sine', 0.1)]],
  },
  saucerCapture: {
    tempo: BEAT,
    voices: [run(['A5', 'D6', 'A5', 'F6', 'C6'], 0.8, 'square', 0.09)],
    bursts: [burst(0.6, 'lowpass', 600, 0.4)],
  },
  saucerEject: {
    tempo: BEAT,
    voices: [[tone('C4', 1.6, 'square', 0.1, { slideTo: 'C5' })]],
    bursts: [burst(1.2, 'lowpass', 800, 0.5)],
  },
  ballLost: {
    tempo: BEAT,
    voices: [[tone('G4', 10, 'sawtooth', 0.11, { slideTo: 'G2' })], [tone('D4', 10, 'triangle', 0.09, { slideTo: 'D2' })]],
  },
  ballReady: { tempo: BEAT, voices: [[tone('C5', 1.2, 'square', 0.09), tone('G5', 1.8, 'square', 0.09)]] },
  gameOver: {
    tempo: BEAT,
    voices: [
      [...run(['E5', 'D5', 'C5', 'A4'], 4, 'square', 0.1), tone('G4', 12, 'square', 0.1)],
      [tone('A2', 8, 'triangle', 0.12), tone('F2', 8, 'triangle', 0.12), tone('E2', 12, 'triangle', 0.12)],
    ],
  },
  gameStart: {
    tempo: BEAT,
    voices: [
      [...run(['C5', 'E5', 'G5', 'C6', 'B5', 'G5'], 2, 'square', 0.1), rest(1), tone('C6', 6, 'square', 0.1), rest(1), tone('G6', 4, 'square', 0.08)],
      [...run(['C3', 'C3', 'G3', 'G3', 'A#2', 'A#2'], 2, 'triangle', 0.12), rest(1), tone('C3', 11, 'triangle', 0.12)],
    ],
  },
  intrusion: {
    tempo: BEAT,
    voices: [
      [...run(['G5', 'C6', 'E6', 'G6'], 2, 'square', 0.11), rest(1), tone('E6', 2, 'square', 0.11), tone('G6', 10, 'square', 0.11)],
      [...run(['C4', 'E4', 'G4', 'C5'], 2, 'triangle', 0.1), rest(1), tone('C4', 12, 'triangle', 0.1)],
    ],
  },
  rank: { tempo: BEAT, voices: [[...run(['C6', 'E6'], 1.4, 'square', 0.1), tone('G6', 3, 'square', 0.1)]] },
  network: {
    tempo: BEAT,
    voices: [
      [...run(['C5', 'G5', 'C6', 'E6', 'G6', 'C7'], 2, 'sawtooth', 0.08), rest(1), tone('G6', 3, 'square', 0.1), tone('C7', 14, 'square', 0.1)],
      [...run(['C3', 'G3', 'C4', 'E4', 'G4', 'C5'], 2, 'triangle', 0.11), rest(1), tone('C3', 17, 'triangle', 0.11)],
    ],
  },
  skillShot: {
    tempo: BEAT,
    voices: [[...run(['C6', 'G6', 'C7', 'G6'], 0.8, 'square', 0.09), tone('C7', 4, 'sine', 0.1)]],
  },
  ballSaved: { tempo: BEAT, voices: [[...run(['E5', 'A5'], 2, 'sine', 0.14), tone('E6', 5, 'sine', 0.14)]] },
  rollbackFire: {
    tempo: BEAT,
    voices: [[tone('A3', 2.4, 'square', 0.12, { slideTo: 'A5' })]],
    bursts: [burst(1.2, 'lowpass', 700, 0.55)],
  },
  rollbackLit: { tempo: BEAT, voices: [[tone('A5', 1.6, 'sine', 0.13), tone('E6', 3, 'sine', 0.13)]] },
  extraBallLit: { tempo: BEAT, voices: [[...run(['C6', 'E6', 'G6'], 1.6, 'sine', 0.13), tone('E6', 3, 'sine', 0.13)]] },
  extraBallWon: {
    tempo: BEAT,
    voices: [
      [...run(['G5', 'G5', 'C6', 'E6'], 2, 'square', 0.1), tone('G6', 8, 'square', 0.1)],
      [...run(['C4', 'C4', 'E4', 'G4'], 2, 'triangle', 0.1), tone('C4', 8, 'triangle', 0.1)],
    ],
  },
  shootAgain: { tempo: BEAT, voices: [[...run(['G5', 'C6', 'G5'], 2, 'square', 0.1), tone('C6', 4, 'square', 0.1)]] },
  tiltWarning: {
    tempo: BEAT,
    voices: [[tone('A2', 4, 'square', 0.13)], [tone('A#2', 4, 'square', 0.1)]],
  },
  tilt: {
    tempo: BEAT,
    voices: [[tone('F2', 18, 'sawtooth', 0.15)], [tone('F#2', 18, 'square', 0.1)]],
    bursts: [burst(2, 'lowpass', 400, 0.4)],
  },
}

/** The multiplier going up: higher at each step, from ×2 to ×5. */
export function multiplierSequence(multiplier: number): Sequence {
  const [first, second] = MULTIPLIER_NOTES[Math.min(5, Math.max(2, multiplier))] ?? MULTIPLIER_NOTES[2]!
  return { tempo: BEAT, voices: [[tone(first, 1.2, 'square', 0.11), tone(second, 2.4, 'square', 0.11)]] }
}

/** One click per spinner turn, 12 at most. */
export function spinnerSequence(turns: number): Sequence {
  const clicks = Math.max(1, Math.min(MAX_SPINNER_CLICKS, turns))
  return {
    tempo: BEAT,
    voices: [Array.from({ length: clicks }, () => [tone('A6', 0.24, 'square', 0.06), rest(0.36)]).flat()],
  }
}

/** One click per 1 000 points of bonus, 20 at most, then a closing note. */
export function bonusSequence(bonus: number): Sequence {
  const clicks = Math.max(1, Math.min(MAX_BONUS_CLICKS, Math.floor(bonus / 1000)))
  return {
    tempo: BEAT,
    voices: [[...Array.from({ length: clicks }, () => [tone('E6', 0.5, 'square', 0.07), rest(0.5)]).flat(), tone('C6', 3, 'square', 0.09)]],
  }
}

/** The sequence of a sound; `step` is the multiplier, the spinner turns or the bonus. */
export function sequenceFor(sound: SoundId, step = 0): Sequence {
  if (sound === 'multiplier') return multiplierSequence(step)
  if (sound === 'spinner') return spinnerSequence(step)
  if (sound === 'bonusCount') return bonusSequence(step)
  return CATALOG[sound]
}
