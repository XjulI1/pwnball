import { describe, expect, it } from 'vitest'
import { createGame } from './setup'
import { gameWith } from './testing/builders'
import { eventsOf, runTicks, type Run } from './testing/run'
import type { Ball, GameInput } from './types'

const HOLD: GameInput = { left: false, right: false, launch: true }
const NONE: GameInput = { left: false, right: false, launch: false }

function launchAfter(heldTicks: number, totalTicks: number): Run {
  return runTicks(createGame(1), totalTicks, (_, index) => (index <= heldTicks ? HOLD : NONE))
}

function inShooterLane(ball: Ball): boolean {
  return ball.x > 486 && ball.y > 300
}

describe('plunger compression', () => {
  it('compresses by 1/60 per tick held', () => {
    expect(runTicks(createGame(1), 30, HOLD).state.plungerTicks / 60).toBe(0.5)
  })

  it('stops at full compression', () => {
    expect(runTicks(createGame(1), 90, HOLD).state.plungerTicks / 60).toBe(1)
  })
})

describe('launch', () => {
  it('launches at 800 + 2600 × compression on release', () => {
    const run = launchAfter(30, 31)
    expect(eventsOf(run, 'ballLaunched')).toEqual([{ type: 'ballLaunched', speed: 2100 }])
    expect(run.state.ball.vy).toBeLessThan(-2000)
    expect(run.state.plungerTicks).toBe(0)
  })

  it('does nothing on release when the ball is not on the plunger', () => {
    const start = gameWith({ ball: { x: 250, y: 600 } })
    const run = runTicks(start, 21, (_, index) => (index <= 20 ? HOLD : NONE))
    expect(eventsOf(run, 'ballLaunched')).toEqual([])
    expect(run.state.ball.vy).toBeGreaterThan(0)
    expect(run.state.plungerTicks).toBe(0)
  })
})

describe('leaving the shooter lane', () => {
  it('sends a full plunge round the arch onto the table for good', () => {
    const run = launchAfter(60, 61 + 120)
    expect(eventsOf(run, 'shooterLaneExited')).toHaveLength(1)
    const exitTick = run.log.find((entry) => entry.event.type === 'shooterLaneExited')?.tick ?? 0
    expect(Math.min(...run.trace.map((ball) => ball.y))).toBeLessThan(60)
    expect(run.trace.slice(exitTick).some(inShooterLane)).toBe(false)
    expect(run.state.ball.x).toBeLessThan(486)
  })

  it('lets a weak plunge fall back onto the plunger', () => {
    const run = launchAfter(6, 7 + 180)
    expect(eventsOf(run, 'shooterLaneExited')).toEqual([])
    const { ball } = run.state
    expect(Math.hypot(ball.vx, ball.vy)).toBeLessThan(20)
    expect(ball.x).toBeGreaterThan(486)
    expect(ball.y).toBeGreaterThan(1000)
  })

  it('deflects a ball coming down the arch back onto the table', () => {
    const run = runTicks(gameWith({ ball: { x: 500, y: 245 }, velocity: { x: 0, y: 800 } }), 120)
    expect(run.trace.some(inShooterLane)).toBe(false)
    expect(run.trace.some((ball) => ball.x < 486 && ball.y > 300)).toBe(true)
  })
})
