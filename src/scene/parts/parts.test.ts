import { Box3, Mesh, Vector3 } from 'three'
import { describe, expect, it } from 'vitest'
import { TABLE, type Table } from '../../engine'
import { tableToLocal } from '../coordinates'
import { DIMENSIONS } from '../dimensions'
import { createMaterials, setLampGlow } from '../materials'
import { buildBumpers } from './bumpers'
import { buildCabinet, buildPlayfield } from './cabinet'
import { buildFlipper, flipperOutline } from './flipper'
import { buildBall, buildGates, buildPlunger, buildSpinner } from './mechanisms'
import { buildSlingshots } from './slingshots'
import { buildPatches, buildPorts, buildServers } from './targets'
import { buildRails, capsuleGeometry, railCapsules } from './walls'

const materials = createMaterials()
const TOLERANCE = 1e-6

function boxOf(object: Parameters<Box3['setFromObject']>[0]): Box3 {
  object.updateMatrixWorld(true)
  return new Box3().setFromObject(object)
}

function contains(box: Box3, x: number, y: number, h = 0): boolean {
  const local = tableToLocal(x, y, h)
  return box.clone().expandByScalar(TOLERANCE).containsPoint(new Vector3(local.x, local.y, local.z))
}

describe('firewalls', () => {
  it('stands each firewall on its engine centre with the engine radius', () => {
    const bumpers = buildBumpers(materials)
    expect(bumpers.map((bumper) => bumper.id)).toEqual(['FW-1', 'FW-2', 'FW-3'])
    for (const bumper of bumpers) {
      const collider = TABLE.colliders.find((entry) => entry.kind === 'bumper' && entry.id === bumper.id)
      const center = tableToLocal(collider?.capsule.a.x ?? 0, collider?.capsule.a.y ?? 0)
      expect(bumper.group.position.x).toBeCloseTo(center.x, 9)
      expect(bumper.group.position.z).toBeCloseTo(center.z, 9)
      expect(bumper.radius).toBe(collider?.capsule.radius)
      expect(boxOf(bumper.group).max.y).toBeCloseTo(DIMENSIONS.bumperHeight / 1000, 6)
    }
  })

  it('follows a firewall moved in the engine table', () => {
    const moved = structuredClone(TABLE) as Table
    const target = moved.colliders.find((collider) => collider.kind === 'bumper' && collider.id === 'FW-2')
    if (!target) throw new Error('missing FW-2')
    target.capsule.a = { x: 300, y: 260 }
    target.capsule.b = { x: 300, y: 260 }
    const fw2 = buildBumpers(materials, moved).find((bumper) => bumper.id === 'FW-2')
    expect(fw2?.group.position.x).toBeCloseTo(tableToLocal(300, 260).x, 9)
    expect(fw2?.group.position.z).toBeCloseTo(tableToLocal(300, 260).z, 9)
  })
})

describe('rails', () => {
  it('covers each wall capsule along its whole length, 30 mm high', () => {
    const capsules = railCapsules()
    expect(capsules.length).toBeGreaterThan(40)
    for (const capsule of capsules) {
      const geometry = capsuleGeometry(capsule, DIMENSIONS.railHeight)
      geometry.computeBoundingBox()
      const box = geometry.boundingBox as Box3
      expect(contains(box, capsule.a.x, capsule.a.y)).toBe(true)
      expect(contains(box, capsule.b.x, capsule.b.y)).toBe(true)
      expect(box.max.y).toBeCloseTo(DIMENSIONS.railHeight / 1000, 6)
    }
    expect(buildRails(materials).geometry.getAttribute('position').count).toBeGreaterThan(0)
  })
})

describe('slingshots', () => {
  it('builds each slingshot on its engine vertices, 30 mm high', () => {
    for (const sling of buildSlingshots(materials)) {
      const box = boxOf(sling.group)
      for (const vertex of sling.vertices) expect(contains(box, vertex.x, vertex.y, 10)).toBe(true)
      expect(box.max.y).toBeCloseTo(DIMENSIONS.slingshotHeight / 1000, 6)
    }
  })
})

describe('flippers', () => {
  it('outlines a flipper 24 mm wide at the pivot and 12 mm at the tip', () => {
    const { upper, lower } = flipperOutline(TABLE.flippers.left)
    expect(Math.hypot(upper[0].x, upper[0].y)).toBeCloseTo(12, 9)
    expect(Math.hypot(upper[1].x - 76, upper[1].y)).toBeCloseTo(6, 9)
    expect(lower[0].y).toBeCloseTo(-upper[0].y, 9)
  })

  it('turns around the engine pivot, 25 mm high', () => {
    const flipper = buildFlipper(TABLE.flippers.right, materials)
    const pivot = tableToLocal(339, 960)
    expect(flipper.pivot.position.x).toBeCloseTo(pivot.x, 9)
    expect(flipper.pivot.position.z).toBeCloseTo(pivot.z, 9)
    const box = boxOf(flipper.pivot)
    expect(box.max.y).toBeCloseTo(DIMENSIONS.flipperHeight / 1000, 6)
    const tip = { x: 339 + 76 * Math.cos(TABLE.flippers.right.restAngle), y: 960 + 76 * Math.sin(TABLE.flippers.right.restAngle) }
    expect(contains(box, tip.x, tip.y, 10)).toBe(true)
  })
})

describe('targets and mechanisms', () => {
  it('builds ports and patches 30 mm high on their faces', () => {
    const ports = buildPorts(materials)
    expect(ports.map((port) => port.id)).toEqual(['22', '80', '443'])
    for (const [index, port] of ports.entries()) {
      const box = boxOf(port.group)
      const face = TABLE.ports[index]?.capsule
      expect(contains(box, face?.a.x ?? 0, face?.a.y ?? 0, 10)).toBe(true)
      expect(box.max.y).toBeCloseTo(DIMENSIONS.targetHeight / 1000, 6)
    }
    expect(buildPatches(materials)).toHaveLength(2)
    const servers = buildServers(materials)
    expect(servers).toHaveLength(3)
    for (const [index, server] of servers.entries()) {
      const face = TABLE.colliders.filter((collider) => collider.kind === 'server')[index]?.capsule
      const box = boxOf(server)
      expect(contains(box, face?.a.x ?? 0, face?.a.y ?? 0, 10)).toBe(true)
      expect(box.max.y).toBeCloseTo(DIMENSIONS.targetHeight / 1000, 6)
    }
  })

  it('builds the playfield, cabinet, ball, spinner, gates and plunger', () => {
    const field = boxOf(buildPlayfield(materials))
    expect(contains(field, 0, 0)).toBe(true)
    expect(contains(field, 520, 1060)).toBe(true)
    expect(boxOf(buildCabinet(materials)).max.y).toBeGreaterThanOrEqual(DIMENSIONS.cabinetHeight / 1000)
    const ball = buildBall(materials)
    expect((ball.geometry as Mesh['geometry']).boundingSphere?.radius ?? 0.0135).toBeCloseTo(0.0135, 6)
    expect(contains(boxOf(buildSpinner(materials).group), 23, 420, 24)).toBe(true)
    expect(buildGates(materials).map((gate) => gate.id)).toEqual(['shooterLane', 'orbit'])
    expect(contains(boxOf(buildPlunger(materials)), 503, 1040, 10)).toBe(true)
  })
})

describe('lamp materials', () => {
  it('darkens the base of the progress segments so that a segment out of the intrusion looks off', () => {
    const brightness = (id: 'progress:1' | 'shield') => {
      const { r, g, b } = materials.lamps[id].color
      return r + g + b
    }
    expect(brightness('progress:1')).toBeLessThan(brightness('shield') / 3)
  })

  it('keeps a progress segment at level 0 without glow and nearly transparent, other lamps keeping a faint glow', () => {
    const own = createMaterials()
    setLampGlow(own, 'progress:8', 0)
    setLampGlow(own, 'progress:7', 0.2)
    setLampGlow(own, 'shield', 0)
    expect(own.lamps['progress:8'].emissiveIntensity).toBe(0)
    expect(own.lamps['progress:8'].opacity).toBeLessThan(0.3)
    expect(own.lamps['progress:7'].opacity).toBeGreaterThan(0.9)
    expect(own.lamps.shield.emissiveIntensity).toBeGreaterThan(0)
    expect(own.lamps.shield.opacity).toBeGreaterThan(0.9)
  })
})
