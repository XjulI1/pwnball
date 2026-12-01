import { describe, expect, it } from 'vitest'
import { CAMERA_PITCH, cameraPitch, cameraPose, framedPoints, projectToScreen, touchReserve } from './camera'
import { localToWorld, tableToLocal } from './coordinates'

const PLAYFIELD_NORMAL = localToWorld({ x: 0, y: 1, z: 0 })
const PHONE = 0.556

function degrees(radians: number): number {
  return (radians * 180) / Math.PI
}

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

function onScreen(aspect: number, x: number, y: number) {
  return projectToScreen(cameraPose(aspect), aspect, localToWorld(tableToLocal(x, y)))
}

describe('camera pose', () => {
  it('tilts its axis 50° on the playfield from a square container on, steeper on taller ones, up to 66°', () => {
    expect(degrees(CAMERA_PITCH)).toBeCloseTo(50, 12)
    for (const aspect of [1, 1.78, 2.5]) expect(degrees(cameraPitch(aspect))).toBeCloseTo(50, 9)
    for (const aspect of [0.46, 0.4]) expect(degrees(cameraPitch(aspect))).toBeCloseTo(66, 9)
    const pitches = [1, 0.85, 0.75, PHONE, 0.5].map((aspect) => cameraPitch(aspect))
    expect(pitches).toEqual([...pitches].sort((a, b) => a - b))
  })

  it.each([0.46, PHONE, 0.75, 1.78])('stands on the axis of the table and looks towards the back at the pitch of an aspect of %f', (aspect) => {
    const { pose, axis } = axisOf(aspect)
    expect(pose.position.x).toBeCloseTo(0, 9)
    const angle = Math.asin(-(axis.x * PLAYFIELD_NORMAL.x + axis.y * PLAYFIELD_NORMAL.y + axis.z * PLAYFIELD_NORMAL.z))
    expect(degrees(angle)).toBeCloseTo(degrees(cameraPitch(aspect)), 1)
    expect(axis.z).toBeLessThan(0)
  })

  it('shows the back of the table narrower than the front', () => {
    const width = (y: number) => onScreen(PHONE, 520, y).x - onScreen(PHONE, 0, y).x
    expect(width(0)).toBeLessThan(width(1060))
  })

  it.each([0.46, PHONE, 0.75, 1, 1.78, 2.5])('fits the playfield and its rails tightly for an aspect of %f', (aspect) => {
    const pose = cameraPose(aspect)
    const bottom = -1 + 2 * touchReserve(aspect) + 0.02
    const projected = framedPoints().map((point) => projectToScreen(pose, aspect, point))
    for (const point of projected) {
      expect(Math.abs(point.x)).toBeLessThanOrEqual(0.98 + 1e-6)
      expect(point.y).toBeLessThanOrEqual(0.98 + 1e-6)
      expect(point.y).toBeGreaterThanOrEqual(bottom - 1e-6)
    }
    const slack = Math.min(
      ...projected.map((point) => Math.min(0.98 - Math.abs(point.x), 0.98 - point.y, point.y - bottom)),
    )
    expect(slack).toBeLessThan(0.04)
  })

  it('keeps a band at the bottom free for the touch buttons in portrait only', () => {
    expect(touchReserve(1)).toBe(0)
    expect(touchReserve(1.78)).toBe(0)
    expect(touchReserve(PHONE)).toBeGreaterThan(0.08)
    expect(touchReserve(0.46)).toBeCloseTo(0.11, 9)
  })

  it('fills a phone in portrait: the front of the playfield spans 95 % of the width, the playfield 80 % of the height', () => {
    const front = onScreen(PHONE, 520, 1060).x - onScreen(PHONE, 0, 1060).x
    const height = onScreen(PHONE, 0, 0).y - onScreen(PHONE, 0, 1060).y
    expect(front / 2).toBeGreaterThan(0.95)
    expect(height / 2).toBeGreaterThan(0.8)
  })

  it('moves closer in landscape', () => {
    expect(distanceToTable(1.78)).toBeLessThan(distanceToTable(0.46))
  })
})
