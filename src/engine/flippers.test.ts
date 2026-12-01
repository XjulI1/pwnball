import { describe, expect, it } from 'vitest'
import { flipperContact } from './physics/flippers'
import { createGame } from './setup'
import { flipperAxis, TABLE } from './table/table'
import { gameWith } from './testing/builders'
import { eventsOf, runTicks, ticksOf } from './testing/run'
import type { GameInput, GameState } from './types'
import { degToRad, radToDeg } from './units'

const LEFT: GameInput = { left: true, right: false, launch: false }
const RIGHT: GameInput = { left: false, right: true, launch: false }
const NONE: GameInput = { left: false, right: false, launch: false }

function angleDeg(state: GameState, side: 'left' | 'right'): number {
  return radToDeg(state.flippers[side].angle)
}

function signedHeightAboveLeftFlipper(state: GameState): number {
  const spec = TABLE.flippers.left
  const { pivot, tip } = flipperAxis(spec, state.flippers.left.angle)
  const along = { x: tip.x - pivot.x, y: tip.y - pivot.y }
  const size = Math.hypot(along.x, along.y)
  return ((state.ball.x - pivot.x) * along.y - (state.ball.y - pivot.y) * along.x) / size
}

describe('flipper rotation', () => {
  it('raises the left flipper at 30 rad/s up to -28°', () => {
    const game = createGame(1)
    expect(angleDeg(runTicks(game, 1, LEFT).state, 'left')).toBeCloseTo(1.35, 2)
    expect(angleDeg(runTicks(game, 2, LEFT).state, 'left')).toBeCloseTo(-27.3, 2)
    const raised = runTicks(game, 3, LEFT).state
    expect(angleDeg(raised, 'left')).toBeCloseTo(-28, 9)
    expect(angleDeg(raised, 'right')).toBeCloseTo(150, 9)
    expect(angleDeg(runTicks(game, 10, LEFT).state, 'left')).toBeCloseTo(-28, 9)
  })

  it('lowers the left flipper back to rest on the 4th tick', () => {
    const raised = gameWith({ raised: ['left'] })
    expect(angleDeg(runTicks(raised, 3, NONE).state, 'left')).toBeLessThan(29.9)
    expect(angleDeg(runTicks(raised, 4, NONE).state, 'left')).toBeCloseTo(30, 9)
  })

  it('raises the right flipper to 208° in 3 ticks', () => {
    expect(angleDeg(runTicks(createGame(1), 3, RIGHT).state, 'right')).toBeCloseTo(208, 9)
  })
})

describe('flipper events', () => {
  it('reports one raise on press and one lowering on release', () => {
    const run = runTicks(createGame(1), 6, (_, index) => (index <= 5 ? RIGHT : NONE))
    expect(eventsOf(run, 'flipperMoved')).toEqual([
      { type: 'flipperMoved', side: 'right', direction: 'up' },
      { type: 'flipperMoved', side: 'right', direction: 'down' },
    ])
    expect(ticksOf(run, 'flipperMoved')).toEqual([1, 6])
  })
})

describe('flipper contact', () => {
  it('measures the tapered flipper', () => {
    const spec = TABLE.flippers.left
    const angle = degToRad(0)
    const nearPivot = flipperContact(spec.pivot.x, spec.pivot.y - 25, spec, angle, 13.5)
    expect(nearPivot?.depth).toBeCloseTo(0.5, 9)
    expect(flipperContact(spec.pivot.x + 76, spec.pivot.y - 19, spec, angle, 13.5)?.depth).toBeCloseTo(0.5, 9)
    expect(flipperContact(spec.pivot.x + 76, spec.pivot.y - 20, spec, angle, 13.5)).toBeNull()
  })

  it('shoots a ball resting on the lowered flipper', () => {
    const spec = TABLE.flippers.left
    const rest = spec.restAngle
    const axis = { x: spec.pivot.x + 50 * Math.cos(rest), y: spec.pivot.y + 50 * Math.sin(rest) }
    const reach = 13.5 + spec.baseRadius + ((spec.tipRadius - spec.baseRadius) * 50) / 76
    const ball = { x: axis.x + Math.sin(rest) * reach, y: axis.y - Math.cos(rest) * reach }
    const run = runTicks(gameWith({ ball }), 6, LEFT)
    expect(Math.min(...run.trace.map((step) => step.vy))).toBeLessThan(-1500)
    let state = gameWith({ ball })
    for (let index = 0; index < 6; index += 1) {
      state = runTicks(state, 1, LEFT).state
      expect(signedHeightAboveLeftFlipper(state)).toBeGreaterThan(0)
    }
  })

  it('cradles a ball dropped on the raised left flipper', () => {
    const run = runTicks(gameWith({ ball: { x: 200, y: 860 }, raised: ['left'] }), 240, LEFT)
    const { ball } = run.state
    expect(Math.hypot(ball.vx, ball.vy)).toBeLessThan(20)
    const contact = flipperContact(ball.x, ball.y, TABLE.flippers.left, run.state.flippers.left.angle, 13.6)
    expect(contact).not.toBeNull()
  })

  it.each([20, 25, 30])('shoots from the cradle into the upper half of the table within 2 seconds after a %i-tick release', (release) => {
    const cradled = runTicks(gameWith({ ball: { x: 200, y: 860 }, raised: ['left'] }), 240, LEFT).state
    const run = runTicks(cradled, 120, (_, index) => (index <= release ? NONE : LEFT))
    expect(Math.min(...run.trace.map((step) => step.y))).toBeLessThan(500)
  })
})
