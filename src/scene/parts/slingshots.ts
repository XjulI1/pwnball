import { ExtrudeGeometry, Group, Mesh, Shape, Vector2 } from 'three'
import { TABLE, type FlipperSide, type Table, type Vec } from '../../engine'
import { tableToLocal } from '../coordinates'
import { DIMENSIONS } from '../dimensions'
import type { SceneMaterials } from '../materials'
import { boxAlong, mm } from './build'

/** A slingshot: rubber prism on the engine vertices and a glowing strip on its active face. */
export type SlingshotPart = { side: FlipperSide; group: Group; vertices: [Vec, Vec, Vec] }

const BEVEL = 1.5

function vertices(side: FlipperSide, table: Table): [Vec, Vec, Vec] {
  const name = side === 'left' ? 'slingLeft' : 'slingRight'
  const [first, second] = table.colliders.filter((collider) => collider.kind === 'wall' && collider.name === name)
  if (!first || !second) throw new Error(`Missing ${name} walls`)
  return [first.capsule.a, first.capsule.b, second.capsule.b]
}

function prism(points: [Vec, Vec, Vec], radius: number): ExtrudeGeometry {
  const local = points.map((point) => tableToLocal(point.x, point.y))
  const shape = new Shape(local.map((point) => new Vector2(point.x, -point.z)))
  const geometry = new ExtrudeGeometry(shape, {
    depth: mm(DIMENSIONS.slingshotHeight - 2 * BEVEL),
    bevelEnabled: true,
    bevelSize: mm(radius),
    bevelThickness: mm(BEVEL),
    bevelSegments: 3,
    curveSegments: 4,
  })
  geometry.rotateX(-Math.PI / 2)
  geometry.translate(0, mm(BEVEL), 0)
  return geometry
}

/** Both slingshots of the table. */
export function buildSlingshots(materials: SceneMaterials, table: Table = TABLE): SlingshotPart[] {
  return (['left', 'right'] as const).map((side) => {
    const corners = vertices(side, table)
    const face = table.colliders.find((collider) => collider.kind === 'slingFace' && collider.side === side)
    const radius = face?.capsule.radius ?? 5
    const normal = face?.kind === 'slingFace' ? face.normal : { x: 0, y: 0 }
    const body = new Mesh(prism(corners, radius), materials.rubber)
    body.castShadow = true
    body.receiveShadow = true
    const [a, , c] = corners
    const shift = (point: Vec) => ({ x: point.x + normal.x * (radius - 1), y: point.y + normal.y * (radius - 1) })
    const strip = new Mesh(boxAlong(shift(a), shift(c), 3, 6, DIMENSIONS.slingshotHeight - 6), materials.lamps[`sling:${side}`])
    const group = new Group()
    group.add(body, strip)
    return { side, group, vertices: corners }
  })
}
