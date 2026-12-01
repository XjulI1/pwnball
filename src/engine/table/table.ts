import type { BumperId, FlipperSide, GateId, Material, PatchId, PortId, SensorId, ServerId, Vec } from '../types'
import { degToRad, secondsToTicks } from '../units'
import { normalize, sub } from '../vector'
import { arcPoints, pointOnCircle, polylineSegments } from './arcs'
import {
  ARCH,
  BALL_RADIUS,
  BUMPERS,
  FLIPPERS,
  LOSS_Y,
  LOWER_GUIDES,
  ORBIT,
  OUTER_WALLS,
  PATCH_RADIUS,
  PATCHES,
  PLUNGER,
  PORT_DEFLECTOR,
  PORT_DEFLECTOR_RADIUS,
  PORT_RADIUS,
  PORTS,
  SAUCER,
  SENSOR_RADIUS,
  SENSORS,
  SERVER_RADIUS,
  SERVERS,
  SHOOTER_LANE,
  SLINGSHOTS,
  TABLE_LENGTH,
  TABLE_WIDTH,
  TOP_LANE_GUIDES,
} from './layout'

/** A segment thickened by a radius; a point when both ends coincide. */
export type Capsule = { a: Vec; b: Vec; radius: number; material: Material }

export type WallName =
  | 'arch'
  | 'leftWall'
  | 'rightWall'
  | 'shooterWall'
  | 'plungerHead'
  | 'orbitGuide'
  | 'topLaneGuide'
  | 'portDeflector'
  | 'leftLowerGuide'
  | 'rightLowerGuide'
  | 'slingLeft'
  | 'slingRight'

/** A static obstacle and the element it belongs to. */
export type Collider =
  | { kind: 'wall'; name: WallName; capsule: Capsule }
  | { kind: 'bumper'; id: BumperId; capsule: Capsule }
  | { kind: 'slingFace'; side: FlipperSide; capsule: Capsule; normal: Vec }
  | { kind: 'patch'; id: PatchId; capsule: Capsule }
  | { kind: 'server'; id: ServerId; capsule: Capsule }

export type PortTarget = { id: PortId; capsule: Capsule }

/** One-way gate: it only stops a ball whose centre is on the side of `blockingNormal`. */
export type Gate = { id: GateId; capsule: Capsule; blockingNormal: Vec }

export type Sensor = { id: SensorId; center: Vec; radius: number }

export type FlipperSpec = {
  side: FlipperSide
  pivot: Vec
  length: number
  baseRadius: number
  tipRadius: number
  restAngle: number
  raisedAngle: number
  raiseSpeed: number
  lowerSpeed: number
}

export type Table = {
  width: number
  length: number
  ballRadius: number
  lossY: number
  colliders: Collider[]
  ports: PortTarget[]
  gates: Gate[]
  sensors: Sensor[]
  spinner: { y: number; xMin: number; xMax: number }
  saucer: {
    center: Vec
    captureRadius: number
    maxCaptureSpeed: number
    holdTicks: number
    ejectSpeed: number
    ejectAngle: number
    ejectSpread: number
    rearmDistance: number
  }
  flippers: Record<FlipperSide, FlipperSpec>
  plunger: {
    ballStart: Vec
    laneX: number
    restingY: number
    maxTicks: number
    baseSpeed: number
    compressionSpeed: number
  }
  shooterLane: { x: number; y: number }
}

function capsule(a: Vec, b: Vec, radius: number, material: Material): Capsule {
  return { a: { ...a }, b: { ...b }, radius, material }
}

function walls(name: WallName, points: readonly Vec[], radius: number, material: Material): Collider[] {
  return polylineSegments(points).map(([a, b]) => ({ kind: 'wall', name, capsule: capsule(a, b, radius, material) }))
}

function slingshot(side: FlipperSide): Collider[] {
  const { a, b, c } = SLINGSHOTS[side]
  const radius = SLINGSHOTS.radius
  const along = normalize(sub(c, a))
  const toward = side === 'left' ? { x: along.y, y: -along.x } : { x: -along.y, y: along.x }
  const name = side === 'left' ? 'slingLeft' : 'slingRight'
  return [
    ...walls(name, [a, b, c], radius, 'rubber'),
    { kind: 'slingFace', side, capsule: capsule(a, c, radius, 'rubber'), normal: toward },
  ]
}

function oneWayGate(id: GateId, a: Vec, b: Vec, blockingNormal: Vec): Gate {
  return { id, capsule: capsule(a, b, id === 'orbit' ? ORBIT.gateRadius : SHOOTER_LANE.gateRadius, 'rail'), blockingNormal }
}

function shooterLaneGate(): Gate {
  const [a, b] = SHOOTER_LANE.gate
  const along = normalize(sub(b, a))
  return oneWayGate('shooterLane', a, b, { x: along.y, y: -along.x })
}

function orbitGate(): Gate {
  const angle = ORBIT.guideArc.toDeg
  const inner = pointOnCircle(ARCH.center, ORBIT.guideArc.radius, angle)
  const outer = pointOnCircle(ARCH.center, ORBIT.gateOuterRadius, angle)
  const radians = degToRad(angle)
  return oneWayGate('orbit', inner, outer, { x: -Math.sin(radians), y: Math.cos(radians) })
}

function flipperSpec(side: FlipperSide): FlipperSpec {
  const layout = FLIPPERS[side]
  return {
    side,
    pivot: { ...layout.pivot },
    length: FLIPPERS.length,
    baseRadius: FLIPPERS.baseRadius,
    tipRadius: FLIPPERS.tipRadius,
    restAngle: degToRad(layout.restDeg),
    raisedAngle: degToRad(layout.raisedDeg),
    raiseSpeed: FLIPPERS.raiseSpeed,
    lowerSpeed: FLIPPERS.lowerSpeed,
  }
}

function buildColliders(): Collider[] {
  const archPoints = arcPoints(ARCH.center, ARCH.radius, ARCH.fromDeg, ARCH.toDeg, ARCH.segments)
  const orbitArc = arcPoints(ARCH.center, ORBIT.guideArc.radius, ORBIT.guideArc.fromDeg, ORBIT.guideArc.toDeg, ORBIT.guideArc.segments)
  const topLaneGuides = TOP_LANE_GUIDES.xs.flatMap((x) =>
    walls('topLaneGuide', [{ x, y: TOP_LANE_GUIDES.yTop }, { x, y: TOP_LANE_GUIDES.yBottom }], TOP_LANE_GUIDES.radius, 'rail'),
  )
  return [
    ...walls('arch', archPoints, ARCH.capsuleRadius, 'rail'),
    ...walls('leftWall', OUTER_WALLS.left, OUTER_WALLS.radius, 'rail'),
    ...walls('rightWall', OUTER_WALLS.right, OUTER_WALLS.radius, 'rail'),
    ...walls('shooterWall', SHOOTER_LANE.wall, SHOOTER_LANE.wallRadius, 'rail'),
    ...walls('plungerHead', SHOOTER_LANE.head, 0, 'plunger'),
    ...walls('orbitGuide', [ORBIT.guideStraight[0], ...orbitArc], ORBIT.guideRadius, 'rail'),
    ...topLaneGuides,
    ...walls('portDeflector', PORT_DEFLECTOR, PORT_DEFLECTOR_RADIUS, 'rail'),
    ...walls('leftLowerGuide', LOWER_GUIDES.left, LOWER_GUIDES.radius, 'rail'),
    ...walls('rightLowerGuide', LOWER_GUIDES.right, LOWER_GUIDES.radius, 'rail'),
    ...slingshot('left'),
    ...slingshot('right'),
    ...BUMPERS.map((bumper): Collider => ({
      kind: 'bumper',
      id: bumper.id,
      capsule: capsule(bumper.center, bumper.center, bumper.radius, 'bumper'),
    })),
    ...PATCHES.map((patch): Collider => ({ kind: 'patch', id: patch.id, capsule: capsule(patch.a, patch.b, PATCH_RADIUS, 'target') })),
    ...SERVERS.map((server): Collider => ({ kind: 'server', id: server.id, capsule: capsule(server.a, server.b, SERVER_RADIUS, 'target') })),
  ]
}

/** Pivot and tip of a flipper's axis at a given angle. */
export function flipperAxis(spec: FlipperSpec, angle: number): { pivot: Vec; tip: Vec } {
  return {
    pivot: spec.pivot,
    tip: { x: spec.pivot.x + spec.length * Math.cos(angle), y: spec.pivot.y + spec.length * Math.sin(angle) },
  }
}

/** The Pwnball table as described in `docs/jeu.md`. */
export const TABLE: Table = {
  width: TABLE_WIDTH,
  length: TABLE_LENGTH,
  ballRadius: BALL_RADIUS,
  lossY: LOSS_Y,
  colliders: buildColliders(),
  ports: PORTS.map((port) => ({ id: port.id, capsule: capsule(port.a, port.b, PORT_RADIUS, 'target') })),
  gates: [shooterLaneGate(), orbitGate()],
  sensors: SENSORS.map((sensor) => ({ id: sensor.id, center: { ...sensor.center }, radius: SENSOR_RADIUS })),
  spinner: { ...ORBIT.spinner },
  saucer: {
    center: { ...SAUCER.center },
    captureRadius: SAUCER.captureRadius,
    maxCaptureSpeed: SAUCER.maxCaptureSpeed,
    holdTicks: secondsToTicks(SAUCER.holdSeconds),
    ejectSpeed: SAUCER.ejectSpeed,
    ejectAngle: degToRad(SAUCER.ejectAngleDeg),
    ejectSpread: degToRad(SAUCER.ejectSpreadDeg),
    rearmDistance: SAUCER.rearmDistance,
  },
  flippers: { left: flipperSpec('left'), right: flipperSpec('right') },
  plunger: {
    ballStart: { ...SHOOTER_LANE.ballStart },
    laneX: SHOOTER_LANE.wall[0].x,
    restingY: SHOOTER_LANE.restingY,
    maxTicks: PLUNGER.maxTicks,
    baseSpeed: PLUNGER.baseSpeed,
    compressionSpeed: PLUNGER.compressionSpeed,
  },
  shooterLane: { x: SHOOTER_LANE.wall[0].x, y: SHOOTER_LANE.wall[0].y },
}
