import { BoxGeometry, CircleGeometry, CylinderGeometry, Group, Mesh, SphereGeometry } from 'three'
import { TABLE, type GateId, type Table } from '../../engine'
import { tableToLocal } from '../coordinates'
import type { SceneMaterials } from '../materials'
import { merge, mm, postAt } from './build'

const HOLE_RADIUS = 16
const SPINNER_AXLE_HEIGHT = 24
const SPINNER_BLADE = { width: 38, height: 22, thickness: 2 }
const GATE_HINGE_HEIGHT = 30
const GATE_FLAP_HEIGHT = 22
const PLUNGER_HEAD = { width: 26, depth: 14, height: 20 }
const PLUNGER_ROD_LENGTH = 34

/** The chrome ball, centred 13.5 mm above the playfield. */
export function buildBall(materials: SceneMaterials, table: Table = TABLE): Mesh {
  const ball = new Mesh(new SphereGeometry(mm(table.ballRadius), 40, 28), materials.ball)
  ball.castShadow = true
  return ball
}

/** The backdoor hole, a dark disc on the playfield. */
export function buildBackdoor(materials: SceneMaterials, table: Table = TABLE): Mesh {
  const hole = new CircleGeometry(mm(HOLE_RADIUS), 32)
  hole.rotateX(-Math.PI / 2)
  const center = tableToLocal(table.saucer.center.x, table.saucer.center.y, 0.3)
  hole.translate(center.x, center.y, center.z)
  return new Mesh(hole, materials.hole)
}

/** The spinner: two posts and a blade that turns around an axle across the orbit lane. */
export function buildSpinner(materials: SceneMaterials, table: Table = TABLE): { group: Group; blade: Mesh } {
  const { y, xMin, xMax } = table.spinner
  const posts = new Mesh(
    merge([
      postAt({ x: xMin + 3, y }, 1.5, 0, SPINNER_AXLE_HEIGHT + 4, 8),
      postAt({ x: xMax - 3, y }, 1.5, 0, SPINNER_AXLE_HEIGHT + 4, 8),
    ]),
    materials.chrome,
  )
  const blade = new Mesh(new BoxGeometry(mm(SPINNER_BLADE.width), mm(SPINNER_BLADE.height), mm(SPINNER_BLADE.thickness)), materials.lamps.spinner)
  const axle = tableToLocal((xMin + xMax) / 2, y, SPINNER_AXLE_HEIGHT)
  blade.position.set(axle.x, axle.y, axle.z)
  blade.castShadow = true
  const group = new Group()
  group.add(posts, blade)
  return { group, blade }
}

/** A one-way gate: a chrome flap hanging from a hinge along the engine gate segment; `swing` turns by `direction × opening`. */
export type GatePart = { id: GateId; hinge: Group; swing: Group; direction: 1 | -1 }

/** Both one-way gates. */
export function buildGates(materials: SceneMaterials, table: Table = TABLE): GatePart[] {
  return table.gates.map((gate) => {
    const a = tableToLocal(gate.capsule.a.x, gate.capsule.a.y)
    const b = tableToLocal(gate.capsule.b.x, gate.capsule.b.y)
    const length = Math.hypot(b.x - a.x, b.z - a.z)
    const heading = Math.atan2(b.z - a.z, b.x - a.x)
    const flap = new Mesh(new BoxGeometry(length, mm(GATE_FLAP_HEIGHT), mm(1.5)), materials.chrome)
    flap.position.y = -mm(GATE_FLAP_HEIGHT / 2)
    flap.castShadow = true
    const rod = new Mesh(new CylinderGeometry(mm(1.2), mm(1.2), length, 8), materials.chrome)
    rod.rotation.z = Math.PI / 2
    const swing = new Group()
    swing.add(flap)
    const hinge = new Group()
    hinge.position.set((a.x + b.x) / 2, mm(GATE_HINGE_HEIGHT), (a.z + b.z) / 2)
    hinge.rotation.y = -heading
    hinge.add(rod, swing)
    const towards = Math.sin(heading) * gate.blockingNormal.x - Math.cos(heading) * gate.blockingNormal.y
    return { id: gate.id, hinge, swing, direction: towards >= 0 ? 1 : -1 }
  })
}

/** The plunger head and rod; the group moves towards the player with the compression. */
export function buildPlunger(materials: SceneMaterials, table: Table = TABLE): Group {
  const head = new Mesh(new BoxGeometry(mm(PLUNGER_HEAD.width), mm(PLUNGER_HEAD.height), mm(PLUNGER_HEAD.depth)), materials.chrome)
  const rod = new Mesh(new CylinderGeometry(mm(4), mm(4), mm(PLUNGER_ROD_LENGTH), 12), materials.chrome)
  rod.rotation.x = Math.PI / 2
  rod.position.set(0, mm(10), mm(PLUNGER_HEAD.depth / 2 + PLUNGER_ROD_LENGTH / 2))
  head.position.y = mm(PLUNGER_HEAD.height / 2)
  head.castShadow = true
  const group = new Group()
  group.add(head, rod)
  const start = table.plunger.ballStart
  const face = tableToLocal(start.x, start.y + table.ballRadius + PLUNGER_HEAD.depth / 2)
  group.position.set(face.x, 0, face.z)
  return group
}
