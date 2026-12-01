import { describe, expect, it } from 'vitest'
import { CAMERA_PITCH, cabinetCorners, cameraPose, projectToScreen } from './camera'
import { localToWorld, tableToLocal } from './coordinates'

const PLAYFIELD_NORMAL = localToWorld({ x: 0, y: 1, z: 0 })

function axisOf(aspect: number) {
  const pose = cameraPose(aspect)
  const axis = {
    x: pose.target.x - pose.position.x,
    y: pose.target.y - pose.position.y,
    z: pose.target.z - pose.position.z,
  }
  const size = Math.hypot(axis.x, axis.y, axis.z)
  return { pose, axis: { x: axis.x / size, y: axis.y / size, z: axis.z / size } }
}

function distanceToTable(aspect: number): number {
  const { position } = cameraPose(aspect)
  const center = localToWorld(tableToLocal(260, 530))
  return Math.hypot(position.x - center.x, position.y - center.y, position.z - center.z)
}

describe('camera pose', () => {
  it('looks towards the back of the table along an axis at 50° to the playfield', () => {
    const { pose, axis } = axisOf(0.75)
    expect(CAMERA_PITCH).toBeCloseTo((50 * Math.PI) / 180, 12)
    expect(pose.position.x).toBeCloseTo(0, 9)
    const angle = Math.asin(-(axis.x * PLAYFIELD_NORMAL.x + axis.y * PLAYFIELD_NORMAL.y + axis.z * PLAYFIELD_NORMAL.z))
    expect((angle * 180) / Math.PI).toBeCloseTo(50, 1)
    expect(axis.z).toBeLessThan(0)
  })

  it('shows the back of the table narrower than the front', () => {
    const pose = cameraPose(0.75)
    const width = (y: number) => {
      const left = projectToScreen(pose, 0.75, localToWorld(tableToLocal(0, y)))
      const right = projectToScreen(pose, 0.75, localToWorld(tableToLocal(520, y)))
      return right.x - left.x
    }
    expect(width(0)).toBeLessThan(width(1060))
  })

  it.each([0.46, 0.75, 1, 1.78])('fits the whole cabinet tightly for an aspect of %f', (aspect) => {
    const pose = cameraPose(aspect)
    const projected = cabinetCorners().map((corner) => projectToScreen(pose, aspect, corner))
    for (const point of projected) {
      expect(Math.abs(point.x)).toBeLessThanOrEqual(0.98 + 1e-6)
      expect(Math.abs(point.y)).toBeLessThanOrEqual(0.98 + 1e-6)
    }
    const closest = Math.max(...projected.map((point) => Math.max(Math.abs(point.x), Math.abs(point.y))))
    expect(closest).toBeGreaterThan(0.94)
  })

  it('moves closer in landscape without changing its tilt', () => {
    expect(distanceToTable(1.78)).toBeLessThan(distanceToTable(0.46))
    const portrait = axisOf(0.46).axis
    const landscape = axisOf(1.78).axis
    expect(landscape.y).toBeCloseTo(portrait.y, 9)
    expect(landscape.z).toBeCloseTo(portrait.z, 9)
  })
})
