import type { BumperId, FlipperSide, PatchId, PortId, SensorId } from '../engine'

/** Every lamp of the table. */
export type LampId =
  | `bumper:${BumperId}`
  | `sling:${FlipperSide}`
  | `lane:${SensorId}`
  | `port:${PortId}`
  | `patch:${PatchId}`
  | 'backdoor'
  | 'orbit'
  | 'spinner'
  | 'shooter'
  | `multiplier:${2 | 3 | 4 | 5}`
  | 'extraBall'
  | 'shield'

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
]
