import type { BumperId, FlipperSide, PatchId, PortId, SensorId, ServerId } from '../engine'

/** Every lamp of the table. */
export type LampId =
  | `bumper:${BumperId}`
  | `sling:${FlipperSide}`
  | `lane:${SensorId}`
  | `port:${PortId}`
  | `patch:${PatchId}`
  | `server:${ServerId}`
  | 'backdoor'
  | 'orbit'
  | 'spinner'
  | 'shooter'
  | `multiplier:${2 | 3 | 4 | 5}`
  | 'extraBall'
  | 'shield'
  | `progress:${ProgressSegment}`

/** Segments of the progress bar, one per step of the longest intrusion, from left to right. */
export const PROGRESS_SEGMENTS = [1, 2, 3, 4, 5, 6, 7, 8] as const

/** One segment of the progress bar. */
export type ProgressSegment = (typeof PROGRESS_SEGMENTS)[number]

/** The lamps of the progress bar, from left to right. */
export const PROGRESS_LAMPS: readonly LampId[] = PROGRESS_SEGMENTS.map((segment) => `progress:${segment}` as const)

/** All lamp identifiers, in a stable order. */
export const LAMP_IDS: readonly LampId[] = [
  'bumper:FW-1',
  'bumper:FW-2',
  'bumper:FW-3',
  'sling:left',
  'sling:right',
  'lane:P',
  'lane:W',
  'lane:N',
  'lane:leftInlane',
  'lane:rightInlane',
  'lane:leftOutlane',
  'lane:rightOutlane',
  'lane:rollback',
  'port:22',
  'port:80',
  'port:443',
  'patch:A',
  'patch:B',
  'server:DB',
  'server:WEB',
  'server:DNS',
  'backdoor',
  'orbit',
  'spinner',
  'shooter',
  'multiplier:2',
  'multiplier:3',
  'multiplier:4',
  'multiplier:5',
  'extraBall',
  'shield',
  ...PROGRESS_LAMPS,
]
