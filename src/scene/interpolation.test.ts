import { describe, expect, it } from 'vitest'
import { createGame, degToRad, type GameState } from '../engine'
import { interpolateAngle, interpolateBall, plungerRecoil } from './interpolation'

function withBall(x: number, y: number, patch: Partial<GameState> = {}): GameState {
  const state = createGame(1)
  return { ...state, ...patch, ball: { ...state.ball, x, y, ...(patch.ball ?? {}) } }
}

describe('ball interpolation', () => {
  it('draws the ball between two ticks', () => {
    expect(interpolateBall(withBall(200, 600), withBall(210, 580), 0.25)).toEqual({ x: 202.5, y: 595, visible: true })
  })

  it('draws a new ball where it is now', () => {
    const lost = withBall(243, 1080, { phase: 'ballLost' })
    const fresh = withBall(503, 1016.5, { ballNumber: 2 })
    expect(interpolateBall(lost, fresh, 0.5)).toEqual({ x: 503, y: 1016.5, visible: true })
  })

  it('jumps to the backdoor on capture and when the ball moved more than 120 mm', () => {
    const rolling = withBall(98, 320)
    const held = withBall(98, 340, { ball: { ...createGame(1).ball, x: 98, y: 340, heldTicks: 90 } })
    expect(interpolateBall(rolling, held, 0.5)).toMatchObject({ x: 98, y: 340 })
    expect(interpolateBall(withBall(100, 100), withBall(100, 230), 0.5)).toMatchObject({ x: 100, y: 230 })
  })

  it('hides the ball outside play', () => {
    expect(interpolateBall(withBall(243, 1080), withBall(243, 1080, { phase: 'ballLost' }), 0.5).visible).toBe(false)
    expect(interpolateBall(withBall(243, 1080), withBall(243, 1080, { phase: 'gameOver' }), 0.5).visible).toBe(false)
  })

  it('pulls the plunger head and the resting ball back by 40 mm × compression', () => {
    const pulled = { ...createGame(1), plungerTicks: 30 }
    expect(plungerRecoil(pulled, pulled, 0.3)).toBeCloseTo(20, 9)
    expect(interpolateBall(pulled, pulled, 0.3)).toEqual({ x: 503, y: 1036.5, visible: true })
  })
})

describe('flipper interpolation', () => {
  it('draws a rising flipper between two ticks', () => {
    const previous = createGame(1)
    const current = { ...previous, flippers: { ...previous.flippers, left: { angle: degToRad(1.35), angularVelocity: -30 } } }
    expect((interpolateAngle(previous, current, 'left', 0.5) * 180) / Math.PI).toBeCloseTo(15.675, 9)
  })
})
