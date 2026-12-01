import { isBallReadyToLaunch, plungerCompression, type FlipperSide, type GameState } from '../engine'
import { DIMENSIONS } from './dimensions'

/** Where to draw the ball, in table millimetres, and whether to draw it. */
export type BallView = { x: number; y: number; visible: boolean }

const JUMP_MM = 120

function lerp(from: number, to: number, alpha: number): number {
  return from + (to - from) * alpha
}

function jumped(previous: GameState, current: GameState): boolean {
  if (previous.ballNumber !== current.ballNumber || previous.phase !== current.phase) return true
  if (previous.ball.heldTicks === 0 && current.ball.heldTicks > 0) return true
  return Math.hypot(current.ball.x - previous.ball.x, current.ball.y - previous.ball.y) > JUMP_MM
}

/** How far the plunger head is pulled back towards the player, in millimetres. */
export function plungerRecoil(previous: GameState, current: GameState, alpha: number): number {
  return DIMENSIONS.plungerTravel * lerp(plungerCompression(previous), plungerCompression(current), alpha)
}

/** The ball between the previous and the current tick, following the plunger while it rests on it. */
export function interpolateBall(previous: GameState, current: GameState, alpha: number): BallView {
  const { ball } = current
  if (current.phase !== 'playing') return { x: ball.x, y: ball.y, visible: false }
  const base = jumped(previous, current)
    ? { x: ball.x, y: ball.y }
    : { x: lerp(previous.ball.x, ball.x, alpha), y: lerp(previous.ball.y, ball.y, alpha) }
  const recoil = isBallReadyToLaunch(current) ? plungerRecoil(previous, current, alpha) : 0
  return { x: base.x, y: base.y + recoil, visible: true }
}

/** A flipper angle between the previous and the current tick, in radians. */
export function interpolateAngle(previous: GameState, current: GameState, side: FlipperSide, alpha: number): number {
  return lerp(previous.flippers[side].angle, current.flippers[side].angle, alpha)
}
