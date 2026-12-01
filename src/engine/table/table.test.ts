import { describe, expect, it } from 'vitest'
import type { Vec } from '../types'
import { degToRad } from '../units'
import { closestOnSegment, distance, dot, sub } from '../vector'
import { flipperAxis, TABLE } from './table'

const ARCH_CENTER = { x: 260, y: 260 }

function wallsNamed(name: string) {
  return TABLE.colliders.filter((collider) => collider.kind === 'wall' && collider.name === name)
}

function touchesCapsule(position: Vec, a: Vec, b: Vec, radius: number): boolean {
  return distance(position, closestOnSegment(position, a, b)) < TABLE.ballRadius + radius
}

function touchesFlipperAtRest(position: Vec): boolean {
  return (['left', 'right'] as const).some((side) => {
    const spec = TABLE.flippers[side]
    const { pivot, tip } = flipperAxis(spec, spec.restAngle)
    const closest = closestOnSegment(position, pivot, tip)
    const radius = spec.baseRadius + (spec.tipRadius - spec.baseRadius) * closest.t
    return distance(position, closest) < TABLE.ballRadius + radius
  })
}

function touchesAnything(position: Vec): boolean {
  const capsules = [
    ...TABLE.colliders.map((collider) => collider.capsule),
    ...TABLE.ports.map((port) => port.capsule),
    ...TABLE.gates.map((gate) => gate.capsule),
  ]
  return (
    capsules.some((capsule) => touchesCapsule(position, capsule.a, capsule.b, capsule.radius)) ||
    touchesFlipperAtRest(position)
  )
}

describe('table dimensions', () => {
  it('is 520 by 1060 mm with a 13.5 mm ball lost beyond y = 1074', () => {
    expect(TABLE.width).toBe(520)
    expect(TABLE.length).toBe(1060)
    expect(TABLE.ballRadius).toBe(13.5)
    expect(TABLE.lossY).toBe(1074)
  })
})

describe('arch and orbit guide', () => {
  it('cuts the back arch into 32 segments on a 260 mm circle from (0, 260) to (520, 260)', () => {
    const arch = wallsNamed('arch')
    expect(arch).toHaveLength(32)
    for (const { capsule } of arch) {
      expect(distance(capsule.a, ARCH_CENTER)).toBeCloseTo(260, 9)
      expect(distance(capsule.b, ARCH_CENTER)).toBeCloseTo(260, 9)
      expect(capsule.radius).toBe(2)
    }
    expect(arch[0]?.capsule.a.x).toBeCloseTo(0, 9)
    expect(arch[0]?.capsule.a.y).toBeCloseTo(260, 9)
    expect(arch[31]?.capsule.b.x).toBeCloseTo(520, 9)
    expect(arch[31]?.capsule.b.y).toBeCloseTo(260, 9)
  })

  it('bends the orbit guide on a 214 mm arc from 180° to 235° in 8 segments', () => {
    const guide = wallsNamed('orbitGuide')
    const arc = guide.filter(({ capsule }) => capsule.a.y <= 260 && capsule.b.y < 260)
    expect(arc).toHaveLength(8)
    for (const { capsule } of arc) {
      expect(distance(capsule.a, ARCH_CENTER)).toBeCloseTo(214, 9)
      expect(distance(capsule.b, ARCH_CENTER)).toBeCloseTo(214, 9)
    }
    const end = arc[7]?.capsule.b
    expect(end?.x).toBeCloseTo(260 + 214 * Math.cos(degToRad(235)), 9)
    expect(end?.y).toBeCloseTo(260 + 214 * Math.sin(degToRad(235)), 9)
    expect(guide.some(({ capsule }) => capsule.a.x === 46 && capsule.a.y === 460)).toBe(true)
  })
})

describe('named elements', () => {
  it('places the three firewalls', () => {
    const bumpers = TABLE.colliders.flatMap((collider) =>
      collider.kind === 'bumper' ? [{ id: collider.id, center: collider.capsule.a, radius: collider.capsule.radius }] : [],
    )
    expect(bumpers).toEqual([
      { id: 'FW-1', center: { x: 195, y: 245 }, radius: 24 },
      { id: 'FW-2', center: { x: 305, y: 245 }, radius: 24 },
      { id: 'FW-3', center: { x: 250, y: 330 }, radius: 24 },
    ])
  })

  it('places the ports, the patches and the slingshot faces', () => {
    expect(TABLE.ports.map((port) => [port.id, port.capsule.a, port.capsule.b])).toEqual([
      ['22', { x: 462, y: 455 }, { x: 462, y: 485 }],
      ['80', { x: 462, y: 495 }, { x: 462, y: 525 }],
      ['443', { x: 462, y: 535 }, { x: 462, y: 565 }],
    ])
    const patches = TABLE.colliders.flatMap((collider) => (collider.kind === 'patch' ? [collider.id] : []))
    expect(patches).toEqual(['A', 'B'])
    const servers = TABLE.colliders.flatMap((collider) =>
      collider.kind === 'server' ? [[collider.id, collider.capsule.a, collider.capsule.b, collider.capsule.radius]] : [],
    )
    expect(servers).toEqual([
      ['DB', { x: 205, y: 440 }, { x: 227, y: 450 }, 3],
      ['WEB', { x: 234, y: 454 }, { x: 256, y: 464 }, 3],
      ['DNS', { x: 263, y: 467 }, { x: 285, y: 477 }, 3],
    ])
    const faces = TABLE.colliders.flatMap((collider) =>
      collider.kind === 'slingFace' ? [[collider.side, collider.capsule.a, collider.capsule.b]] : [],
    )
    expect(faces).toEqual([
      ['left', { x: 84, y: 740 }, { x: 128, y: 878 }],
      ['right', { x: 402, y: 740 }, { x: 358, y: 878 }],
    ])
  })

  it('places every sensor, the spinner, the backdoor and both gates', () => {
    expect(TABLE.sensors.map((sensor) => [sensor.id, sensor.center])).toEqual([
      ['P', { x: 200, y: 130 }],
      ['W', { x: 250, y: 130 }],
      ['N', { x: 300, y: 130 }],
      ['leftOutlane', { x: 22, y: 820 }],
      ['leftInlane', { x: 64, y: 820 }],
      ['rightInlane', { x: 422, y: 820 }],
      ['rightOutlane', { x: 464, y: 820 }],
      ['rollback', { x: 22, y: 900 }],
    ])
    expect(TABLE.spinner).toEqual({ y: 420, xMin: 0, xMax: 46 })
    expect(TABLE.saucer.center).toEqual({ x: 98, y: 340 })
    expect(TABLE.gates.map((gate) => gate.id)).toEqual(['shooterLane', 'orbit'])
  })

  it('sets up both flippers', () => {
    const { left, right } = TABLE.flippers
    expect(left.pivot).toEqual({ x: 147, y: 960 })
    expect(left.restAngle).toBeCloseTo(degToRad(30), 12)
    expect(left.raisedAngle).toBeCloseTo(degToRad(-28), 12)
    expect(right.pivot).toEqual({ x: 339, y: 960 })
    expect(right.restAngle).toBeCloseTo(degToRad(150), 12)
    expect(right.raisedAngle).toBeCloseTo(degToRad(208), 12)
    for (const spec of [left, right]) {
      expect([spec.length, spec.baseRadius, spec.tipRadius]).toEqual([76, 12, 6])
    }
  })

  it('gives each obstacle its material', () => {
    const materialOf = (name: string) => wallsNamed(name)[0]?.capsule.material
    expect(materialOf('arch')).toBe('rail')
    expect(materialOf('slingLeft')).toBe('rubber')
    expect(materialOf('plungerHead')).toBe('plunger')
    expect(TABLE.ports[0]?.capsule.material).toBe('target')
    const bumper = TABLE.colliders.find((collider) => collider.kind === 'bumper')
    expect(bumper?.capsule.material).toBe('bumper')
  })
})

describe('table invariants', () => {
  it('leaves every passage clear for the ball', () => {
    const passages: Vec[] = [
      { x: 503, y: 700 },
      { x: 22, y: 450 },
      { x: 200, y: 130 },
      { x: 250, y: 130 },
      { x: 300, y: 130 },
      { x: 64, y: 790 },
      { x: 422, y: 790 },
      { x: 22, y: 790 },
      { x: 464, y: 790 },
      { x: 243, y: 1000 },
    ]
    for (const passage of passages) expect(touchesAnything(passage), JSON.stringify(passage)).toBe(false)
  })

  it('closes the space behind the port bank to the ball', () => {
    for (let y = 455; y <= 565; y += 1) expect(touchesAnything({ x: 474, y })).toBe(true)
  })

  it('blocks the arch side of the shooter lane gate and the counter-clockwise side of the orbit gate', () => {
    const [shooter, orbit] = TABLE.gates
    expect(shooter?.blockingNormal.x).toBeLessThan(0)
    expect(shooter?.blockingNormal.y).toBeLessThan(0)
    expect(orbit?.blockingNormal.x).toBeCloseTo(-Math.sin(degToRad(235)), 9)
    expect(orbit?.blockingNormal.y).toBeCloseTo(Math.cos(degToRad(235)), 9)
    for (const gate of TABLE.gates) {
      expect(dot(gate.blockingNormal, sub(gate.capsule.b, gate.capsule.a))).toBeCloseTo(0, 9)
    }
  })
})
