import { degToRad, TABLE } from '../engine'

/** A point of the scene, in metres. */
export type Point3 = { x: number; y: number; z: number }

/** Table millimetres per scene metre. */
export const MM_PER_METRE = 1000

/** Slope of the playfield, back higher than the front. */
export const TABLE_TILT = degToRad(6.5)

const CENTER_X = TABLE.width / 2
const CENTER_Y = TABLE.length / 2

/** Table point (x, y) at height `h` above the playfield, in the frame of the tilted playfield. */
export function tableToLocal(x: number, y: number, h = 0): Point3 {
  return { x: (x - CENTER_X) / MM_PER_METRE, y: h / MM_PER_METRE, z: (y - CENTER_Y) / MM_PER_METRE }
}

/** Point of the playfield frame expressed in the scene, after the tilt around X. */
export function localToWorld(point: Point3): Point3 {
  const cos = Math.cos(TABLE_TILT)
  const sin = Math.sin(TABLE_TILT)
  return { x: point.x, y: point.y * cos - point.z * sin, z: point.y * sin + point.z * cos }
}
