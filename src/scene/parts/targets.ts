import { CircleGeometry, ExtrudeGeometry, Group, Mesh, PlaneGeometry, RingGeometry, Shape, type BufferGeometry, type MeshStandardMaterial } from 'three'
import { TABLE, type Capsule, type PortId, type Table, type Vec } from '../../engine'
import type { ArtInsert } from '../art/layout'
import { tableToLocal } from '../coordinates'
import { DIMENSIONS } from '../dimensions'
import type { LampId } from '../lampIds'
import type { SceneMaterials } from '../materials'
import { boxAlong, mm } from './build'

/** A port: its group is lowered when the port drops. */
export type PortPart = { id: PortId; group: Group }

/** A lamp insert lying on the playfield. */
export type InsertPart = { lamp: LampId; mesh: Mesh }

const INSERT_LIFT = 0.4
const ARROW_LENGTH = 26
const ARROW_WIDTH = 16
const DOT_RADIUS = 7
const SEGMENT = { width: 18, depth: 12 }

/** The three ports, each a glowing block along its engine face. */
export function buildPorts(materials: SceneMaterials, table: Table = TABLE): PortPart[] {
  return table.ports.map((port) => {
    const block = new Mesh(
      boxAlong(port.capsule.a, port.capsule.b, port.capsule.radius * 2, 0, DIMENSIONS.targetHeight),
      materials.lamps[`port:${port.id}`],
    )
    block.castShadow = true
    const group = new Group()
    group.add(block)
    return { id: port.id, group }
  })
}

/** The two patches, glowing blocks along their engine faces. */
export function buildPatches(materials: SceneMaterials, table: Table = TABLE): Mesh[] {
  return table.colliders.flatMap((collider) => {
    if (collider.kind !== 'patch') return []
    return [standupBlock(collider.capsule, materials.lamps[`patch:${collider.id}`])]
  })
}

/** The three servers, glowing blocks along their engine faces. */
export function buildServers(materials: SceneMaterials, table: Table = TABLE): Mesh[] {
  return table.colliders.flatMap((collider) => {
    if (collider.kind !== 'server') return []
    return [standupBlock(collider.capsule, materials.lamps[`server:${collider.id}`])]
  })
}

function standupBlock(capsule: Capsule, material: MeshStandardMaterial): Mesh {
  const mesh = new Mesh(boxAlong(capsule.a, capsule.b, capsule.radius * 2, 0, DIMENSIONS.targetHeight), material)
  mesh.castShadow = true
  return mesh
}

function arrowGeometry(): BufferGeometry {
  const shape = new Shape()
  shape.moveTo(mm(ARROW_LENGTH / 2), 0)
  shape.lineTo(-mm(ARROW_LENGTH / 2), mm(ARROW_WIDTH / 2))
  shape.lineTo(-mm(ARROW_LENGTH / 4), 0)
  shape.lineTo(-mm(ARROW_LENGTH / 2), -mm(ARROW_WIDTH / 2))
  shape.lineTo(mm(ARROW_LENGTH / 2), 0)
  const geometry = new ExtrudeGeometry(shape, { depth: mm(DIMENSIONS.insertThickness), bevelEnabled: false })
  geometry.rotateX(-Math.PI / 2)
  return geometry
}

function flatGeometry(insert: ArtInsert): BufferGeometry {
  switch (insert.shape) {
    case 'segment':
      return new PlaneGeometry(mm(SEGMENT.width), mm(SEGMENT.depth))
    case 'ring':
      return new RingGeometry(mm(17), mm(22), 32)
    case 'dot':
      return new CircleGeometry(mm(DOT_RADIUS), 24)
    default:
      return new CircleGeometry(mm(DIMENSIONS.insertRadius), 24)
  }
}

function insertGeometry(insert: ArtInsert): BufferGeometry {
  if (insert.shape === 'arrow') return arrowGeometry()
  const flat = flatGeometry(insert)
  flat.rotateX(-Math.PI / 2)
  return flat
}

/** Lamp inserts placed by the art layout. */
export function buildInserts(inserts: readonly ArtInsert[], materials: SceneMaterials): InsertPart[] {
  return inserts.map((insert) => {
    const mesh = new Mesh(insertGeometry(insert), materials.lamps[insert.lamp])
    const at: Vec = insert.at
    const local = tableToLocal(at.x, at.y, INSERT_LIFT)
    mesh.position.set(local.x, local.y, local.z)
    mesh.rotation.y = (-insert.direction * Math.PI) / 180
    mesh.receiveShadow = true
    return { lamp: insert.lamp, mesh }
  })
}
