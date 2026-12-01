import { BoxGeometry, BufferGeometry, CylinderGeometry } from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import type { Vec } from '../../engine'
import { MM_PER_METRE, tableToLocal } from '../coordinates'

/** Millimetres to scene metres. */
export function mm(value: number): number {
  return value / MM_PER_METRE
}

/** Merges geometries into one and releases the pieces. */
export function merge(pieces: BufferGeometry[]): BufferGeometry {
  const merged = mergeGeometries(pieces)
  for (const piece of pieces) piece.dispose()
  if (!merged) throw new Error('Cannot merge incompatible geometries')
  return merged
}

/** A box between two table points, `width` mm wide, from height `bottom` to `top` mm. */
export function boxAlong(a: Vec, b: Vec, width: number, bottom: number, top: number): BoxGeometry {
  const start = tableToLocal(a.x, a.y)
  const end = tableToLocal(b.x, b.y)
  const dx = end.x - start.x
  const dz = end.z - start.z
  const box = new BoxGeometry(Math.max(Math.hypot(dx, dz), mm(0.1)), mm(top - bottom), mm(width))
  box.rotateY(-Math.atan2(dz, dx))
  box.translate((start.x + end.x) / 2, mm((top + bottom) / 2), (start.z + end.z) / 2)
  return box
}

/** An upright cylinder centred on a table point, from height `bottom` to `top` mm. */
export function postAt(at: Vec, radius: number, bottom: number, top: number, segments = 20): CylinderGeometry {
  const post = new CylinderGeometry(mm(radius), mm(radius), mm(top - bottom), segments)
  const center = tableToLocal(at.x, at.y)
  post.translate(center.x, mm((top + bottom) / 2), center.z)
  return post
}

/** A box between two table rectangles' corners, from height `bottom` to `top` mm. */
export function slab(x0: number, x1: number, y0: number, y1: number, bottom: number, top: number): BoxGeometry {
  const box = new BoxGeometry(mm(x1 - x0), mm(top - bottom), mm(y1 - y0))
  const center = tableToLocal((x0 + x1) / 2, (y0 + y1) / 2)
  box.translate(center.x, mm((top + bottom) / 2), center.z)
  return box
}
