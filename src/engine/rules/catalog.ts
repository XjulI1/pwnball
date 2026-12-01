import type { BumperId, GameEvent, PatchId, PortId, RulesState, ServerId, TopLaneId } from '../types'
import { secondsToTicks } from '../units'

/** What a step of an intrusion aims at: a firewall, a port, a patch, a server, a top lane, the tunnel (orbit) or the backdoor. */
export type MissionTarget =
  | { kind: 'bumper'; id: BumperId }
  | { kind: 'port'; id: PortId }
  | { kind: 'patch'; id: PatchId }
  | { kind: 'server'; id: ServerId }
  | { kind: 'lane'; id: TopLaneId }
  | { kind: 'orbit' }
  | { kind: 'backdoor' }

/** An intrusion: its name, its base reward and the targets of its steps, in order. */
export type Intrusion = { name: string; reward: number; steps: readonly MissionTarget[] }

const TOP_LANES: readonly TopLaneId[] = ['P', 'W', 'N']
const TUNNEL: MissionTarget = { kind: 'orbit' }
const BACKDOOR: MissionTarget = { kind: 'backdoor' }

function firewall(id: BumperId): MissionTarget {
  return { kind: 'bumper', id }
}

function port(id: PortId): MissionTarget {
  return { kind: 'port', id }
}

function patch(id: PatchId): MissionTarget {
  return { kind: 'patch', id }
}

function server(id: ServerId): MissionTarget {
  return { kind: 'server', id }
}

function lane(id: TopLaneId): MissionTarget {
  return { kind: 'lane', id }
}

/** The five intrusions, in the order they are played (`docs/jeu.md`). */
export const INTRUSIONS: readonly Intrusion[] = [
  { name: 'Reconnaissance', reward: 25000, steps: [lane('W'), firewall('FW-3'), server('WEB'), port('80'), TUNNEL] },
  { name: 'Scan de ports', reward: 50000, steps: [port('22'), server('DNS'), port('80'), lane('P'), port('443'), TUNNEL] },
  { name: 'Force brute', reward: 75000, steps: [firewall('FW-1'), server('DB'), firewall('FW-2'), patch('A'), firewall('FW-3'), BACKDOOR] },
  { name: 'Tunnel', reward: 100000, steps: [patch('A'), TUNNEL, lane('N'), server('WEB'), patch('B'), TUNNEL, port('22')] },
  {
    name: 'Backdoor',
    reward: 150000,
    steps: [port('443'), server('DB'), patch('B'), TUNNEL, lane('W'), server('DNS'), firewall('FW-2'), BACKDOOR],
  },
]

/** Steps of the longest intrusion. */
export const MAX_STEPS = Math.max(...INTRUSIONS.map((intrusion) => intrusion.steps.length))

/** Base points of a step completed before the last one of its intrusion. */
export const STEP_REWARD = 5000

/** The target of the step in progress, or `null` past the last intrusion. */
export function missionTarget(rules: RulesState): MissionTarget | null {
  return INTRUSIONS[rules.intrusion]?.steps[rules.progress] ?? null
}

/** True when an event reaches a target. */
export function hitsTarget(event: GameEvent, target: MissionTarget): boolean {
  switch (target.kind) {
    case 'bumper':
      return event.type === 'bumperHit' && event.id === target.id
    case 'port':
      return event.type === 'portDropped' && event.id === target.id
    case 'patch':
      return event.type === 'patchHit' && event.id === target.id
    case 'server':
      return event.type === 'serverHit' && event.id === target.id
    case 'lane':
      return event.type === 'laneEntered' && event.lane === target.id
    case 'orbit':
      return event.type === 'orbitCompleted'
    case 'backdoor':
      return event.type === 'saucerCaptured'
  }
}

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
