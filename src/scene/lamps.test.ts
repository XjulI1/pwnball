import { describe, expect, it } from 'vitest'
import { createGame, MAX_STEPS, type GameEvent, type GameState } from '../engine'
import type { TimedEvent } from '../loop/frameDriver'
import { LAMP_IDS, PROGRESS_LAMPS } from './lampIds'
import { createLampBoard, gateOpening, lampLevel, portHeight, recordEvents, spinnerAngle, targetLamps } from './lamps'

const NEW_GAME = createGame(1)
const IDLE: GameState = { ...NEW_GAME, rules: { ...NEW_GAME.rules, skillLane: null, rollbackLit: false, progress: 1 } }

function at(tick: number, ...events: GameEvent[]): TimedEvent[] {
  return events.map((event) => ({ tick, event }))
}

function holding(): GameState {
  return { ...IDLE, ball: { ...IDLE.ball, x: 98, y: 340, heldTicks: 50 } }
}

describe('lamps', () => {
  it('starts with only the rollback, the skill shot lane, the first target and the steps of the first intrusion lit', () => {
    const board = createLampBoard()
    const game = { ...NEW_GAME, rules: { ...NEW_GAME.rules, skillLane: 'W' as const } }
    const expected: Partial<Record<string, number>> = {
      'lane:rollback': 1,
      'lane:W': 1,
      'progress:1': 1,
      'progress:2': 0.2,
      'progress:3': 0.2,
      'progress:4': 0.2,
      'progress:5': 0.2,
    }
    for (const lamp of LAMP_IDS) expect(lampLevel(board, lamp, 0, game), lamp).toBe(expected[lamp] ?? 0)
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

describe('mission lamps', () => {
  function onStep(intrusion: number, progress: number): GameState {
    return { ...IDLE, rules: { ...IDLE.rules, intrusion, progress } }
  }

  it('names the lamps of each kind of target', () => {
    expect(targetLamps({ kind: 'bumper', id: 'FW-2' })).toEqual(['bumper:FW-2'])
    expect(targetLamps({ kind: 'port', id: '443' })).toEqual(['port:443'])
    expect(targetLamps({ kind: 'patch', id: 'A' })).toEqual(['patch:A'])
    expect(targetLamps({ kind: 'server', id: 'DNS' })).toEqual(['server:DNS'])
    expect(targetLamps({ kind: 'lane', id: 'N' })).toEqual(['lane:N'])
    expect(targetLamps({ kind: 'orbit' })).toEqual(['orbit', 'spinner'])
    expect(targetLamps({ kind: 'backdoor' })).toEqual(['backdoor'])
    expect(targetLamps(null)).toEqual([])
  })

  it('blinks the targeted port 15 ticks on, 15 ticks off, the other ports staying off', () => {
    const game = onStep(0, 3)
    const board = createLampBoard()
    for (let time = 0; time < 15; time += 1) expect(lampLevel(board, 'port:80', time, game)).toBe(1)
    for (let time = 15; time < 30; time += 1) expect(lampLevel(board, 'port:80', time, game)).toBe(0)
    expect(lampLevel(board, 'port:22', 3, game)).toBe(0)
    expect(lampLevel(board, 'port:443', 3, game)).toBe(0)
  })

  it('blinks the targeted server and the targeted top lane', () => {
    const board = createLampBoard()
    expect([lampLevel(board, 'server:WEB', 3, onStep(0, 2)), lampLevel(board, 'server:WEB', 20, onStep(0, 2))]).toEqual([1, 0])
    expect(lampLevel(board, 'server:DB', 3, onStep(0, 2))).toBe(0)
    expect([lampLevel(board, 'lane:N', 3, onStep(3, 2)), lampLevel(board, 'lane:N', 20, onStep(3, 2))]).toEqual([1, 0])
  })

  it('blinks the orbit arrow and the spinner together for the tunnel', () => {
    const game = onStep(0, 4)
    const board = createLampBoard()
    expect([lampLevel(board, 'orbit', 3, game), lampLevel(board, 'spinner', 3, game)]).toEqual([1, 1])
    expect([lampLevel(board, 'orbit', 20, game), lampLevel(board, 'spinner', 20, game)]).toEqual([0, 0])
  })

  it('keeps an event flash over the blink of the target', () => {
    const board = recordEvents(createLampBoard(), at(15, { type: 'patchHit', id: 'A' }))
    expect(lampLevel(board, 'patch:A', 15, onStep(3, 0))).toBe(1)
  })

  it('lets the busy backdoor and the complete bank take precedence', () => {
    const backdoor = { ...holding(), rules: { ...holding().rules, intrusion: 4, progress: 7 } }
    expect(lampLevel(createLampBoard(), 'backdoor', 15, backdoor)).toBeGreaterThanOrEqual(0.4)
    const board = recordEvents(createLampBoard(), at(0, { type: 'portBankCompleted' }))
    expect(lampLevel(board, 'port:80', 8, onStep(0, 3))).toBe(0)
  })

  it('has one segment per step of the longest intrusion', () => {
    expect(PROGRESS_LAMPS).toHaveLength(MAX_STEPS)
    expect(MAX_STEPS).toBe(8)
  })

  it('lights the steps done, blinks the step in progress, glows faintly over the steps left and leaves the others off', () => {
    const game = onStep(3, 2)
    const board = createLampBoard()
    const on = PROGRESS_LAMPS.map((lamp) => lampLevel(board, lamp, 3, game))
    const off = PROGRESS_LAMPS.map((lamp) => lampLevel(board, lamp, 20, game))
    expect(on).toEqual([1, 1, 1, 0.2, 0.2, 0.2, 0.2, 0])
    expect(off).toEqual([1, 1, 0, 0.2, 0.2, 0.2, 0.2, 0])
  })

  it('uses every segment for the eight steps of Backdoor', () => {
    const levels = PROGRESS_LAMPS.map((lamp) => lampLevel(createLampBoard(), lamp, 3, onStep(4, 7)))
    expect(levels).toEqual([1, 1, 1, 1, 1, 1, 1, 1])
  })

  it('blinks the segments of a completed intrusion, then follows the next one', () => {
    const board = recordEvents(createLampBoard(), at(400, { type: 'intrusionCompleted', intrusion: 0, name: 'Reconnaissance', reward: 25000 }))
    const next = onStep(1, 0)
    const levels = (time: number) => PROGRESS_LAMPS.map((lamp) => lampLevel(board, lamp, time, next))
    expect(levels(400)).toEqual([1, 1, 1, 1, 1, 0, 0, 0])
    expect(levels(408)).toEqual([0, 0, 0, 0, 0, 0, 0, 0])
    expect(levels(416)).toEqual([1, 1, 1, 1, 1, 0, 0, 0])
    expect(levels(480)).toEqual([1, 0.2, 0.2, 0.2, 0.2, 0.2, 0, 0])
  })
})
