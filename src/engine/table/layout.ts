import type { BumperId, PatchId, PortId, SensorId, ServerId, Vec } from '../types'

export const TABLE_WIDTH = 520
export const TABLE_LENGTH = 1060
export const BALL_RADIUS = 13.5
export const LOSS_Y = 1074

export const ARCH = { center: { x: 260, y: 260 }, radius: 260, fromDeg: 180, toDeg: 360, segments: 32, capsuleRadius: 2 }

export const OUTER_WALLS = {
  radius: 2,
  left: [{ x: 0, y: 260 }, { x: 0, y: 1060 }],
  right: [{ x: 520, y: 260 }, { x: 520, y: 1060 }],
} as const

export const SHOOTER_LANE = {
  wall: [{ x: 486, y: 300 }, { x: 486, y: 1060 }],
  wallRadius: 3,
  head: [{ x: 486, y: 1030 }, { x: 520, y: 1030 }],
  gate: [{ x: 486, y: 300 }, { x: 519, y: 262 }],
  gateRadius: 2,
  ballStart: { x: 503, y: 1016.5 },
  restingY: 990,
} as const

export const ORBIT = {
  guideStraight: [{ x: 46, y: 460 }, { x: 46, y: 260 }],
  guideArc: { radius: 214, fromDeg: 180, toDeg: 235, segments: 8 },
  guideRadius: 4,
  gateOuterRadius: 258,
  gateRadius: 2,
  spinner: { y: 420, xMin: 0, xMax: 46 },
} as const

export const TOP_LANE_GUIDES = { xs: [175, 225, 275, 325], yTop: 105, yBottom: 150, radius: 4 } as const

export const BUMPERS: readonly { id: BumperId; center: Vec; radius: number }[] = [
  { id: 'FW-1', center: { x: 195, y: 245 }, radius: 24 },
  { id: 'FW-2', center: { x: 305, y: 245 }, radius: 24 },
  { id: 'FW-3', center: { x: 250, y: 330 }, radius: 24 },
]

export const SAUCER = {
  center: { x: 98, y: 340 },
  captureRadius: 16,
  maxCaptureSpeed: 1200,
  holdSeconds: 1.5,
  ejectSpeed: 1400,
  ejectAngleDeg: 60,
  ejectSpreadDeg: 4,
  rearmDistance: 30,
} as const

export const PORTS: readonly { id: PortId; a: Vec; b: Vec }[] = [
  { id: '22', a: { x: 462, y: 455 }, b: { x: 462, y: 485 } },
  { id: '80', a: { x: 462, y: 495 }, b: { x: 462, y: 525 } },
  { id: '443', a: { x: 462, y: 535 }, b: { x: 462, y: 565 } },
]
export const PORT_RADIUS = 4
export const PORT_DEFLECTOR = [{ x: 486, y: 400 }, { x: 452, y: 438 }] as const
export const PORT_DEFLECTOR_RADIUS = 4

export const PATCHES: readonly { id: PatchId; a: Vec; b: Vec }[] = [
  { id: 'A', a: { x: 6, y: 590 }, b: { x: 6, y: 620 } },
  { id: 'B', a: { x: 6, y: 640 }, b: { x: 6, y: 670 } },
]
export const PATCH_RADIUS = 3

export const SERVERS: readonly { id: ServerId; a: Vec; b: Vec }[] = [
  { id: 'DB', a: { x: 205, y: 440 }, b: { x: 227, y: 450 } },
  { id: 'WEB', a: { x: 234, y: 454 }, b: { x: 256, y: 464 } },
  { id: 'DNS', a: { x: 263, y: 467 }, b: { x: 285, y: 477 } },
]
export const SERVER_RADIUS = 3

export const LOWER_GUIDES = {
  left: [{ x: 44, y: 700 }, { x: 44, y: 840 }, { x: 138, y: 948 }],
  right: [{ x: 442, y: 700 }, { x: 442, y: 840 }, { x: 348, y: 948 }],
  radius: 4,
} as const

export const SENSOR_RADIUS = 14

export const SENSORS: readonly { id: SensorId; center: Vec }[] = [
  { id: 'P', center: { x: 200, y: 130 } },
  { id: 'W', center: { x: 250, y: 130 } },
  { id: 'N', center: { x: 300, y: 130 } },
  { id: 'leftOutlane', center: { x: 22, y: 820 } },
  { id: 'leftInlane', center: { x: 64, y: 820 } },
  { id: 'rightInlane', center: { x: 422, y: 820 } },
  { id: 'rightOutlane', center: { x: 464, y: 820 } },
  { id: 'rollback', center: { x: 22, y: 900 } },
]

export const SLINGSHOTS = {
  left: { a: { x: 84, y: 740 }, b: { x: 84, y: 830 }, c: { x: 128, y: 878 } },
  right: { a: { x: 402, y: 740 }, b: { x: 402, y: 830 }, c: { x: 358, y: 878 } },
  radius: 5,
} as const

export const FLIPPERS = {
  left: { pivot: { x: 147, y: 960 }, restDeg: 30, raisedDeg: -28 },
  right: { pivot: { x: 339, y: 960 }, restDeg: 150, raisedDeg: 208 },
  length: 76,
  baseRadius: 12,
  tipRadius: 6,
  raiseSpeed: 30,
  lowerSpeed: 20,
} as const

export const PLUNGER = {
  maxTicks: 60,
  baseSpeed: 800,
  compressionSpeed: 2600,
} as const
