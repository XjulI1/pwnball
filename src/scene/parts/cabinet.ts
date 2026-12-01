import { Group, Mesh, PlaneGeometry } from 'three'
import { TABLE, type Table } from '../../engine'
import { tableToLocal } from '../coordinates'
import { DIMENSIONS } from '../dimensions'
import type { SceneMaterials } from '../materials'
import { merge, mm, slab } from './build'

const FRONT_HEIGHT = 30
const TRIM = 4

/** The painted playfield, lying flat at height 0. */
export function buildPlayfield(materials: SceneMaterials, table: Table = TABLE): Mesh {
  const plane = new PlaneGeometry(mm(table.width), mm(table.length))
  plane.rotateX(-Math.PI / 2)
  const center = tableToLocal(table.width / 2, table.length / 2)
  plane.translate(center.x, 0, center.z)
  const mesh = new Mesh(plane, materials.playfield)
  mesh.receiveShadow = true
  return mesh
}

/** Cabinet walls around the playfield, lower at the front, with a neon trim. */
export function buildCabinet(materials: SceneMaterials, table: Table = TABLE): Group {
  const margin = DIMENSIONS.cabinetMargin
  const high = DIMENSIONS.cabinetHeight
  const { width, length } = table
  const walls = merge([
    slab(-margin, 0, -margin, length + margin, 0, high),
    slab(width, width + margin, -margin, length + margin, 0, high),
    slab(0, width, -margin, 0, 0, high),
    slab(0, width, length, length + margin, -FRONT_HEIGHT, FRONT_HEIGHT),
  ])
  const trim = merge([
    slab(-TRIM, 0, -margin, length + margin, high, high + 2),
    slab(width, width + TRIM, -margin, length + margin, high, high + 2),
    slab(0, width, -TRIM, 0, high, high + 2),
    slab(0, width, length, length + TRIM, FRONT_HEIGHT, FRONT_HEIGHT + 2),
  ])
  const group = new Group()
  const body = new Mesh(walls, materials.cabinet)
  body.receiveShadow = true
  group.add(body, new Mesh(trim, materials.cabinetTrim))
  return group
}
