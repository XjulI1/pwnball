import type { BumperId, GameEvent, TopLaneId } from '../types'
import { secondsToTicks } from '../units'

/** An intrusion: its name, how many matching events complete it and its base reward. */
export type Intrusion = { name: string; goal: number; reward: number; advancedBy: (event: GameEvent) => boolean }

const TOP_LANES: readonly TopLaneId[] = ['P', 'W', 'N']

/** The five intrusions, in the order they are played (`docs/jeu.md`). */
export const INTRUSIONS: readonly Intrusion[] = [
  {
    name: 'Reconnaissance',
    goal: 3,
    reward: 25000,
    advancedBy: (event) => event.type === 'laneEntered' && TOP_LANES.includes(event.lane as TopLaneId),
  },
  { name: 'Scan de ports', goal: 1, reward: 50000, advancedBy: (event) => event.type === 'portBankCompleted' },
  {
    name: 'Force brute',
    goal: 20,
    reward: 75000,
    advancedBy: (event) => event.type === 'bumperHit' && (['FW-1', 'FW-2', 'FW-3'] as BumperId[]).includes(event.id),
  },
  { name: 'Tunnel', goal: 2, reward: 100000, advancedBy: (event) => event.type === 'orbitCompleted' },
  { name: 'Backdoor', goal: 1, reward: 150000, advancedBy: (event) => event.type === 'saucerCaptured' },
]

/** Index of the intrusion that lights the extra ball. */
export const EXTRA_BALL_INTRUSION = 2

/** Ranks, from the start of the game to Root. */
export const RANKS: readonly string[] = ['Script kiddie', 'Bidouilleur', 'Hacker', 'Pirate', 'Élite', 'Root']

/** What each action adds to the end-of-ball bonus. */
export const BONUS = { bumper: 100, topLane: 500, port: 1000, orbit: 2000, backdoor: 5000, intrusion: 10000 } as const

export const TOP_LANE_IDS = TOP_LANES
export const MAX_MULTIPLIER = 5
export const SKILL_SHOT_POINTS = 50000
export const SKILL_SHOT_TICKS = secondsToTicks(5)
export const BALL_SAVE_TICKS = secondsToTicks(10)
export const ROLLBACK_SPEED = 2600
export const NUDGE_SPEED = 150
export const WARNINGS_BEFORE_TILT = 2
export const WARNING_TICKS = secondsToTicks(4)
