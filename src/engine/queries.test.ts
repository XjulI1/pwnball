import { describe, expect, it } from 'vitest'
import {
  flipperAngle,
  flipperTip,
  isBallHeld,
  isBallInShooterLane,
  isBallReadyToLaunch,
  plungerCompression,
  standingPorts,
} from './queries'
import { createGame } from './setup'
import { TABLE } from './table/table'
import { gameWith } from './testing/builders'
import { runTicks } from './testing/run'

describe('queries', () => {
  it('tells whether the ball is in the shooter lane and ready to launch', () => {
    const fresh = createGame(1)
    expect(isBallInShooterLane(fresh)).toBe(true)
    expect(isBallReadyToLaunch(fresh)).toBe(true)
    const climbing = gameWith({ ball: { x: 503, y: 600 }, velocity: { x: 0, y: -2000 } })
    expect(isBallInShooterLane(climbing)).toBe(true)
    expect(isBallReadyToLaunch(climbing)).toBe(false)
    expect(isBallInShooterLane(gameWith({ ball: { x: 250, y: 600 } }))).toBe(false)
  })

  it('reads the plunger compression', () => {
    expect(plungerCompression(runTicks(createGame(1), 15, { left: false, right: false, launch: true }).state)).toBe(0.25)
  })

  it('lists the standing ports', () => {
    expect(standingPorts(gameWith({ ports: { '80': false } }))).toEqual(['22', '443'])
  })

  it('tells whether the backdoor holds the ball', () => {
    const held = gameWith({ ball: { x: 98, y: 340 } })
    held.ball.heldTicks = 40
    expect(isBallHeld(held)).toBe(true)
    expect(isBallHeld(createGame(1))).toBe(false)
  })

  it('reads the angle and tip of each flipper', () => {
    const state = gameWith({ raised: ['right'] })
    expect(flipperAngle(state, 'left')).toBe(TABLE.flippers.left.restAngle)
    expect(flipperAngle(state, 'right')).toBe(TABLE.flippers.right.raisedAngle)
    const tip = flipperTip(state, 'left')
    expect(tip.x).toBeCloseTo(147 + 76 * Math.cos(Math.PI / 6), 9)
    expect(tip.y).toBeCloseTo(960 + 76 * Math.sin(Math.PI / 6), 9)
  })
})
