import { PerspectiveCamera, Vector3 } from 'three'
import { degToRad, TABLE } from '../engine'
import { localToWorld, tableToLocal, type Point3 } from './coordinates'
import { DIMENSIONS } from './dimensions'

/** Vertical field of view, in degrees. */
export const CAMERA_FOV = 34

/** Angle between the camera axis and the playfield, for a container at least as wide as high. */
export const CAMERA_PITCH = degToRad(50)

export const CAMERA_NEAR = 0.05
export const CAMERA_FAR = 12

/** Where the camera stands and what it looks at, in scene metres. */
export type CameraPose = { position: Point3; target: Point3 }

const PORTRAIT_PITCH = degToRad(66)
const PORTRAIT_FROM = 1
const PORTRAIT_FULL = 0.46
const PORTRAIT_RESERVE = 0.11
const SCREEN_LIMIT = 0.98
const SEARCH_STEPS = 48
const CENTERING_STEPS = 6

type Frame = { aspect: number; axis: Point3; up: Point3; center: Point3; bottom: number; points: Point3[] }

function perpendicularUp(axis: Point3): Point3 {
  const along = axis.y
  const up = { x: -along * axis.x, y: 1 - along * axis.y, z: -along * axis.z }
  const size = Math.hypot(up.x, up.y, up.z)
  return { x: up.x / size, y: up.y / size, z: up.z / size }
}

function portraitShare(aspect: number): number {
  return Math.min(1, Math.max(0, (PORTRAIT_FROM - aspect) / (PORTRAIT_FROM - PORTRAIT_FULL)))
}

/** Pitch of the camera for a container of the given width / height: 50°, rising to 66° on tall containers. */
export function cameraPitch(aspect: number): number {
  return CAMERA_PITCH + (PORTRAIT_PITCH - CAMERA_PITCH) * portraitShare(aspect)
}

/** Share of the container height kept free at the bottom for the touch buttons, in portrait only. */
export function touchReserve(aspect: number): number {
  return PORTRAIT_RESERVE * portraitShare(aspect)
}

/** The corners of the playfield and of the top of its rails, in scene metres: what the camera frames. */
export function framedPoints(): Point3[] {
  const xs = [0, TABLE.width]
  const ys = [0, TABLE.length]
  const hs = [0, DIMENSIONS.railHeight]
  return xs.flatMap((x) => ys.flatMap((y) => hs.map((h) => localToWorld(tableToLocal(x, y, h)))))
}

const FRAMED = framedPoints()

function frameFor(aspect: number): Frame {
  const pitch = cameraPitch(aspect)
  const axis = localToWorld({ x: 0, y: -Math.sin(pitch), z: -Math.cos(pitch) })
  return {
    aspect,
    axis,
    up: perpendicularUp(axis),
    center: localToWorld(tableToLocal(TABLE.width / 2, TABLE.length / 2, DIMENSIONS.railHeight / 2)),
    bottom: -SCREEN_LIMIT + 2 * touchReserve(aspect),
    points: FRAMED,
  }
}

function poseAt(frame: Frame, distance: number, shift: number): CameraPose {
  const { axis, up, center } = frame
  const position = {
    x: center.x - axis.x * distance + up.x * shift,
    y: center.y - axis.y * distance + up.y * shift,
    z: center.z - axis.z * distance + up.z * shift,
  }
  return { position, target: { x: position.x + axis.x, y: position.y + axis.y, z: position.z + axis.z } }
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

function extents(frame: Frame, pose: CameraPose): { minY: number; maxY: number; reachX: number } {
  const camera = cameraFor(pose, frame.aspect)
  const projected = frame.points.map((point) => new Vector3(point.x, point.y, point.z).project(camera))
  const ys = projected.map((point) => point.y)
  return { minY: Math.min(...ys), maxY: Math.max(...ys), reachX: Math.max(...projected.map((point) => Math.abs(point.x))) }
}

function centeredPose(frame: Frame, distance: number): CameraPose {
  const middle = (SCREEN_LIMIT + frame.bottom) / 2
  const halfHeight = Math.tan(degToRad(CAMERA_FOV / 2)) * distance
  let shift = 0
  for (let step = 0; step < CENTERING_STEPS; step += 1) {
    const { minY, maxY } = extents(frame, poseAt(frame, distance, shift))
    shift += ((minY + maxY) / 2 - middle) * halfHeight
  }
  return poseAt(frame, distance, shift)
}

function fits(frame: Frame, pose: CameraPose): boolean {
  const { minY, maxY, reachX } = extents(frame, pose)
  return reachX <= SCREEN_LIMIT && maxY <= SCREEN_LIMIT && minY >= frame.bottom
}

/** Fixed camera pose that fits the playfield and its rails in a container of the given width / height. */
export function cameraPose(aspect: number): CameraPose {
  const frame = frameFor(aspect)
  let near = 0.2
  let far = 20
  for (let step = 0; step < SEARCH_STEPS; step += 1) {
    const middle = (near + far) / 2
    if (fits(frame, centeredPose(frame, middle))) far = middle
    else near = middle
  }
  return centeredPose(frame, far)
}
