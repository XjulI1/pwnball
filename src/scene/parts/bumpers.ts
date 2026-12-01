import { CylinderGeometry, Group, Mesh, TorusGeometry } from 'three'
import { TABLE, type BumperId, type Table } from '../../engine'
import { tableToLocal } from '../coordinates'
import { DIMENSIONS } from '../dimensions'
import type { SceneMaterials } from '../materials'
import { mm } from './build'

/** A firewall: black base, chrome ring and glowing cap, placed on its engine centre. */
export type BumperPart = { id: BumperId; group: Group; radius: number }

const RING_TUBE = 2.5
const SEGMENTS = 32

/** The three firewalls of the table. */
export function buildBumpers(materials: SceneMaterials, table: Table = TABLE): BumperPart[] {
  return table.colliders.flatMap((collider) => {
    if (collider.kind !== 'bumper') return []
    const radius = collider.capsule.radius
    const base = DIMENSIONS.bumperBaseHeight
    const capHeight = DIMENSIONS.bumperHeight - base - RING_TUBE
    const group = new Group()
    const body = new Mesh(new CylinderGeometry(mm(radius), mm(radius), mm(base), SEGMENTS), materials.plastic)
    body.position.y = mm(base / 2)
    const ring = new Mesh(new TorusGeometry(mm(radius + 1), mm(RING_TUBE), 10, SEGMENTS), materials.chrome)
    ring.rotation.x = Math.PI / 2
    ring.position.y = mm(base + RING_TUBE / 2)
    const cap = new Mesh(new CylinderGeometry(mm(radius * 0.8), mm(radius * 0.9), mm(capHeight), SEGMENTS), materials.lamps[`bumper:${collider.id}`])
    cap.position.y = mm(DIMENSIONS.bumperHeight - capHeight / 2)
    for (const mesh of [body, ring, cap]) mesh.castShadow = true
    group.add(body, ring, cap)
    const center = tableToLocal(collider.capsule.a.x, collider.capsule.a.y)
    group.position.set(center.x, center.y, center.z)
    return [{ id: collider.id, group, radius }]
  })
}
