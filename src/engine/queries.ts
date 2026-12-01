import { isBallOnPlunger } from './physics/plunger'
import { flipperAxis, TABLE } from './table/table'
import type { FlipperSide, GameState, PortId, Vec } from './types'

/** True while the ball is between the shooter lane walls, below the lane gate. */
export function isBallInShooterLane(state: GameState): boolean {
  return state.ball.x > TABLE.shooterLane.x && state.ball.y > TABLE.shooterLane.y
}

/** True when releasing the plunger would launch the ball. */
export function isBallReadyToLaunch(state: GameState): boolean {
  return state.phase === 'playing' && isBallOnPlunger(state.ball)
}

/** Spring compression, from 0 (rest) to 1 (fully pulled). */
export function plungerCompression(state: GameState): number {
  return state.plungerTicks / TABLE.plunger.maxTicks
}

/** Ports still standing, in table order. */
export function standingPorts(state: GameState): PortId[] {
  return TABLE.ports.filter((port) => state.ports[port.id]).map((port) => port.id)
}

/** True while the backdoor holds the ball. */
export function isBallHeld(state: GameState): boolean {
  return state.ball.heldTicks > 0
}

/** Current angle of a flipper, in radians. */
export function flipperAngle(state: GameState, side: FlipperSide): number {
  return state.flippers[side].angle
}

/** Current position of the centre of a flipper's tip. */
export function flipperTip(state: GameState, side: FlipperSide): Vec {
  return flipperAxis(TABLE.flippers[side], state.flippers[side].angle).tip
}
