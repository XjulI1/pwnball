import { BufferGeometry, Mesh } from 'three'
import { TABLE, type Capsule, type Table, type WallName } from '../../engine'
import { DIMENSIONS } from '../dimensions'
import type { SceneMaterials } from '../materials'
import { boxAlong, merge, postAt } from './build'

const MIN_RADIUS = 2
const DRAWN_ELSEWHERE: readonly WallName[] = ['plungerHead', 'slingLeft', 'slingRight']

/** Rounded wall of a capsule: a box along the segment and a post at each end. */
export function capsuleGeometry(capsule: Capsule, height: number): BufferGeometry {
  const radius = Math.max(capsule.radius, MIN_RADIUS)
  return merge([
    boxAlong(capsule.a, capsule.b, radius * 2, 0, height),
    postAt(capsule.a, radius, 0, height, 12),
    postAt(capsule.b, radius, 0, height, 12),
  ])
}

/** Capsules drawn as metal rails: every wall of the engine table but the plunger head and the slingshots. */
export function railCapsules(table: Table = TABLE): Capsule[] {
  return table.colliders.flatMap((collider) =>
    collider.kind === 'wall' && !DRAWN_ELSEWHERE.includes(collider.name) ? [collider.capsule] : [],
  )
}

/** All rails, guides and the arch of the table as one mesh. */
export function buildRails(materials: SceneMaterials, table: Table = TABLE): Mesh {
  const geometry = merge(railCapsules(table).map((capsule) => capsuleGeometry(capsule, DIMENSIONS.railHeight)))
  const mesh = new Mesh(geometry, materials.chrome)
  mesh.castShadow = true
  mesh.receiveShadow = true
  return mesh
}
