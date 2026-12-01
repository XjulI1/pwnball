import { describe, expect, it } from 'vitest'
import { createGame, type GameEvent, type GameState } from '../engine'
import type { TimedEvent } from '../loop/frameDriver'
import { LAMP_IDS } from './lampIds'
import { createLampBoard, gateOpening, lampLevel, portHeight, recordEvents, spinnerAngle } from './lamps'

const NEW_GAME = createGame(1)
const IDLE: GameState = { ...NEW_GAME, rules: { ...NEW_GAME.rules, skillLane: null, rollbackLit: false } }

function at(tick: number, ...events: GameEvent[]): TimedEvent[] {
  return events.map((event) => ({ tick, event }))
}

function holding(): GameState {
  return { ...IDLE, ball: { ...IDLE.ball, x: 98, y: 340, heldTicks: 50 } }
}

describe('lamps', () => {
  it('starts with only the rollback and the skill shot lane lit', () => {
    const board = createLampBoard()
    const game = { ...NEW_GAME, rules: { ...NEW_GAME.rules, skillLane: 'W' as const } }
    for (const lamp of LAMP_IDS) {
      expect(lampLevel(board, lamp, 0, game), lamp).toBe(lamp === 'lane:rollback' || lamp === 'lane:W' ? 1 : 0)
    }
  })

  it('shows the state of the rules', () => {
    const board = createLampBoard()
    const rules = {
      ...IDLE.rules,
      litLanes: { P: true, W: false, N: false },
      multiplier: 3,
      extraBallLit: true,
      shieldTicksLeft: 200,
      patches: { A: true, B: false },
    }
    const game = { ...IDLE, rules }
    const levels = Object.fromEntries(LAMP_IDS.map((lamp) => [lamp, lampLevel(board, lamp, 5, game)]))
    expect(levels).toMatchObject({
      'lane:P': 1,
      'lane:W': 0,
      'multiplier:2': 1,
      'multiplier:3': 1,
      'multiplier:4': 0,
      'multiplier:5': 0,
      extraBall: 1,
      shield: 1,
      'patch:A': 1,
      'patch:B': 0,
    })
    expect(lampLevel(board, 'shield', 5, { ...game, rules: { ...rules, tilted: true } })).toBe(0)
  })

  it('blinks the skill shot lane 10 ticks on, 10 ticks off', () => {
    const game = { ...IDLE, rules: { ...IDLE.rules, skillLane: 'N' as const } }
    const board = createLampBoard()
    for (let time = 0; time < 10; time += 1) expect(lampLevel(board, 'lane:N', time, game)).toBe(1)
    for (let time = 10; time < 20; time += 1) expect(lampLevel(board, 'lane:N', time, game)).toBe(0)
  })

  it('adds an event flash over a rule level', () => {
    const game = { ...IDLE, rules: { ...IDLE.rules, skillLane: 'N' as const } }
    const board = recordEvents(createLampBoard(), at(12, { type: 'laneEntered', lane: 'N' }))
    expect(lampLevel(board, 'lane:N', 12, game)).toBe(1)
  })

  it('flashes a firewall and lets it fade in 8 ticks', () => {
    const board = recordEvents(createLampBoard(), at(100, { type: 'bumperHit', id: 'FW-1' }))
    expect(lampLevel(board, 'bumper:FW-1', 100, IDLE)).toBe(1)
    expect(lampLevel(board, 'bumper:FW-1', 104, IDLE)).toBeCloseTo(0.5, 9)
    expect(lampLevel(board, 'bumper:FW-1', 108, IDLE)).toBe(0)
    expect(lampLevel(board, 'bumper:FW-2', 104, IDLE)).toBe(0)
  })

  it.each<[GameEvent, string, number]>([
    [{ type: 'slingshotHit', side: 'right' }, 'sling:right', 6],
    [{ type: 'laneEntered', lane: 'W' }, 'lane:W', 30],
    [{ type: 'portDropped', id: '80' }, 'port:80', 20],
    [{ type: 'patchHit', id: 'B' }, 'patch:B', 20],
    [{ type: 'orbitCompleted' }, 'orbit', 45],
    [{ type: 'spinnerSpun', turns: 3 }, 'spinner', 20],
    [{ type: 'ballLaunched', speed: 2000 }, 'shooter', 30],
  ])('flashes on %o', (event, lamp, duration) => {
    const board = recordEvents(createLampBoard(), at(10, event))
    const id = lamp as (typeof LAMP_IDS)[number]
    expect(lampLevel(board, id, 10, IDLE)).toBe(1)
    expect(lampLevel(board, id, 10 + duration - 1, IDLE)).toBeGreaterThan(0)
    expect(lampLevel(board, id, 10 + duration, IDLE)).toBe(0)
  })

  it('blinks the three ports together when the bank is complete', () => {
    const board = recordEvents(createLampBoard(), at(300, { type: 'portDropped', id: '443' }, { type: 'portBankCompleted' }))
    for (const lamp of ['port:22', 'port:80', 'port:443'] as const) {
      expect(lampLevel(board, lamp, 300, IDLE)).toBe(1)
      expect(lampLevel(board, lamp, 308, IDLE)).toBe(0)
      expect(lampLevel(board, lamp, 316, IDLE)).toBe(1)
      expect(lampLevel(board, lamp, 324, IDLE)).toBe(0)
      expect(lampLevel(board, lamp, 364, IDLE)).toBe(0)
    }
  })

  it('pulses the backdoor while it holds the ball, then turns it off', () => {
    const board = recordEvents(createLampBoard(), at(500, { type: 'saucerCaptured' }))
    const levels = Array.from({ length: 90 }, (_, index) => lampLevel(board, 'backdoor', 500 + index, holding()))
    for (const level of levels) {
      expect(level).toBeGreaterThanOrEqual(0.4)
      expect(level).toBeLessThanOrEqual(1)
    }
    expect(new Set(levels.map((level) => level.toFixed(3))).size).toBeGreaterThan(5)
    expect(lampLevel(board, 'backdoor', 600, IDLE)).toBe(0)
  })
})

describe('animations', () => {
  it('sinks a dropped port in 4 ticks and raises it in 4 ticks', () => {
    const dropped = recordEvents(createLampBoard(), at(100, { type: 'portDropped', id: '80' }))
    expect(portHeight(dropped, '80', 100, false)).toBe(30)
    expect(portHeight(dropped, '80', 102, false)).toBeCloseTo(15, 9)
    expect(portHeight(dropped, '80', 104, false)).toBe(0)
    expect(portHeight(dropped, '80', 150, false)).toBe(0)
    expect(portHeight(dropped, '22', 102, true)).toBe(30)
    const raised = recordEvents(dropped, at(200, { type: 'portsReset' }))
    expect(portHeight(raised, '80', 200, true)).toBe(0)
    expect(portHeight(raised, '80', 202, true)).toBeCloseTo(15, 9)
    expect(portHeight(raised, '80', 204, true)).toBe(30)
  })

  it('turns the spinner blade the announced number of turns in 30 ticks', () => {
    const board = recordEvents(createLampBoard(), at(200, { type: 'spinnerSpun', turns: 6 }))
    expect(spinnerAngle(board, 200)).toBe(0)
    expect(spinnerAngle(board, 215)).toBeGreaterThan(6 * Math.PI)
    expect(spinnerAngle(board, 230)).toBeCloseTo(12 * Math.PI, 9)
    expect(spinnerAngle(board, 260)).toBeCloseTo(12 * Math.PI, 9)
  })

  it('swings a crossed gate up to 70° and back in 20 ticks', () => {
    const board = recordEvents(createLampBoard(), at(50, { type: 'shooterLaneExited' }))
    expect(gateOpening(board, 'shooterLane', 50)).toBe(0)
    expect((gateOpening(board, 'shooterLane', 60) * 180) / Math.PI).toBeCloseTo(70, 9)
    expect(gateOpening(board, 'shooterLane', 70)).toBeCloseTo(0, 9)
    expect(gateOpening(board, 'orbit', 60)).toBe(0)
  })
})
