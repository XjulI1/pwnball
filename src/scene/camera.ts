import { PerspectiveCamera, Vector3 } from 'three'
import { degToRad, TABLE } from '../engine'
import { localToWorld, tableToLocal, type Point3 } from './coordinates'
import { DIMENSIONS } from './dimensions'

/** Vertical field of view, in degrees. */
export const CAMERA_FOV = 34

/** Angle between the camera axis and the playfield. */
export const CAMERA_PITCH = degToRad(50)

export const CAMERA_NEAR = 0.05
export const CAMERA_FAR = 12

/** Where the camera stands and what it looks at, in scene metres. */
export type CameraPose = { position: Point3; target: Point3 }

const SCREEN_LIMIT = 0.98
const SEARCH_STEPS = 48
const CENTERING_STEPS = 4

const AXIS = localToWorld({ x: 0, y: -Math.sin(CAMERA_PITCH), z: -Math.cos(CAMERA_PITCH) })
const UP = perpendicularUp(AXIS)
const CENTER = localToWorld(tableToLocal(TABLE.width / 2, TABLE.length / 2, DIMENSIONS.cabinetHeight / 2))

function perpendicularUp(axis: Point3): Point3 {
  const along = axis.y
  const up = { x: -along * axis.x, y: 1 - along * axis.y, z: -along * axis.z }
  const size = Math.hypot(up.x, up.y, up.z)
  return { x: up.x / size, y: up.y / size, z: up.z / size }
}

/** The eight corners of the cabinet box, in scene metres. */
export function cabinetCorners(): Point3[] {
  const margin = DIMENSIONS.cabinetMargin
  const xs = [-margin, TABLE.width + margin]
  const ys = [-margin, TABLE.length + margin]
  const hs = [0, DIMENSIONS.cabinetHeight]
  return xs.flatMap((x) => ys.flatMap((y) => hs.map((h) => localToWorld(tableToLocal(x, y, h)))))
}

const CORNERS = cabinetCorners()

function poseAt(distance: number, shift: number): CameraPose {
  const position = {
    x: CENTER.x - AXIS.x * distance + UP.x * shift,
    y: CENTER.y - AXIS.y * distance + UP.y * shift,
    z: CENTER.z - AXIS.z * distance + UP.z * shift,
  }
  return { position, target: { x: position.x + AXIS.x, y: position.y + AXIS.y, z: position.z + AXIS.z } }
}

function cameraFor(pose: CameraPose, aspect: number): PerspectiveCamera {
  const camera = new PerspectiveCamera(CAMERA_FOV, aspect, CAMERA_NEAR, CAMERA_FAR)
  applyPose(camera, pose, aspect)
  return camera
}

/** Moves a Three.js camera to a pose for a given aspect ratio. */
export function applyPose(camera: PerspectiveCamera, pose: CameraPose, aspect: number): void {
  camera.fov = CAMERA_FOV
  camera.aspect = aspect
  camera.up.set(0, 1, 0)
  camera.position.set(pose.position.x, pose.position.y, pose.position.z)
  camera.lookAt(pose.target.x, pose.target.y, pose.target.z)
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld(true)
}

/** Normalised screen position (-1 to 1 on each axis) of a scene point seen from a pose. */
export function projectToScreen(pose: CameraPose, aspect: number, point: Point3): { x: number; y: number } {
  const projected = new Vector3(point.x, point.y, point.z).project(cameraFor(pose, aspect))
  return { x: projected.x, y: projected.y }
}

function extents(pose: CameraPose, aspect: number): { minY: number; maxY: number; reach: number } {
  const camera = cameraFor(pose, aspect)
  const projected = CORNERS.map((corner) => new Vector3(corner.x, corner.y, corner.z).project(camera))
  const ys = projected.map((point) => point.y)
  const reach = Math.max(...projected.map((point) => Math.max(Math.abs(point.x), Math.abs(point.y))))
  return { minY: Math.min(...ys), maxY: Math.max(...ys), reach }
}

function centeredPose(distance: number, aspect: number): CameraPose {
  let shift = 0
  const halfHeight = Math.tan(degToRad(CAMERA_FOV / 2)) * distance
  for (let step = 0; step < CENTERING_STEPS; step += 1) {
    const { minY, maxY } = extents(poseAt(distance, shift), aspect)
    shift += ((minY + maxY) / 2) * halfHeight
  }
  return poseAt(distance, shift)
}

/** Fixed camera pose that fits the whole cabinet in a container of the given width / height. */
export function cameraPose(aspect: number): CameraPose {
  let near = 0.2
  let far = 20
  for (let step = 0; step < SEARCH_STEPS; step += 1) {
    const middle = (near + far) / 2
    if (extents(centeredPose(middle, aspect), aspect).reach <= SCREEN_LIMIT) far = middle
    else near = middle
  }
  return centeredPose(far, aspect)
}
