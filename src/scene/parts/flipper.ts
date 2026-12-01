import { ExtrudeGeometry, Group, Mesh, Shape } from 'three'
import type { FlipperSide, FlipperSpec, Vec } from '../../engine'
import { tableToLocal } from '../coordinates'
import { DIMENSIONS } from '../dimensions'
import type { SceneMaterials } from '../materials'
import { mm } from './build'

const BEVEL = 1.5

/** Tangent points of the tapered flipper outline, in the flipper frame (x from pivot to tip). */
export function flipperOutline(spec: FlipperSpec): { slope: number; upper: [Vec, Vec]; lower: [Vec, Vec] } {
  const slope = Math.asin((spec.baseRadius - spec.tipRadius) / spec.length)
  const along = Math.sin(slope)
  const across = Math.cos(slope)
  return {
    slope,
    upper: [
      { x: spec.baseRadius * along, y: spec.baseRadius * across },
      { x: spec.length + spec.tipRadius * along, y: spec.tipRadius * across },
    ],
    lower: [
      { x: spec.baseRadius * along, y: -spec.baseRadius * across },
      { x: spec.length + spec.tipRadius * along, y: -spec.tipRadius * across },
    ],
  }
}

function outlineShape(spec: FlipperSpec): Shape {
  const { slope, upper, lower } = flipperOutline(spec)
  const shape = new Shape()
  shape.moveTo(mm(upper[0].x), mm(upper[0].y))
  shape.absarc(0, 0, mm(spec.baseRadius), Math.PI / 2 - slope, (3 * Math.PI) / 2 + slope, false)
  shape.lineTo(mm(lower[1].x), mm(lower[1].y))
  shape.absarc(mm(spec.length), 0, mm(spec.tipRadius), -Math.PI / 2 + slope, Math.PI / 2 - slope, false)
  shape.lineTo(mm(upper[0].x), mm(upper[0].y))
  return shape
}

/** A flipper: pivot group on the engine pivot, to be turned by `-angle` around the vertical axis. */
export type FlipperPart = { side: FlipperSide; pivot: Group }

/** Builds a flipper from its engine definition. */
export function buildFlipper(spec: FlipperSpec, materials: SceneMaterials): FlipperPart {
  const geometry = new ExtrudeGeometry(outlineShape(spec), {
    depth: mm(DIMENSIONS.flipperHeight - 2 * BEVEL),
    bevelEnabled: true,
    bevelSize: mm(BEVEL),
    bevelThickness: mm(BEVEL),
    bevelSegments: 2,
    curveSegments: 16,
  })
  geometry.rotateX(-Math.PI / 2)
  geometry.translate(0, mm(BEVEL), 0)
  const body = new Mesh(geometry, [materials.flipperTop, materials.flipperRubber])
  body.castShadow = true
  body.receiveShadow = true
  const pivot = new Group()
  const at = tableToLocal(spec.pivot.x, spec.pivot.y)
  pivot.position.set(at.x, 0, at.z)
  pivot.rotation.y = -spec.restAngle
  pivot.add(body)
  return { side: spec.side, pivot }
}
