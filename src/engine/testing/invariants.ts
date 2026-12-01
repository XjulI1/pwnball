import { capsuleContact } from '../physics/capsule'
import { flipperContact } from '../physics/flippers'
import { TABLE } from '../table/table'
import type { GameState, Vec } from '../types'
import { distance, dot, sub } from '../vector'

const ARCH_CENTER: Vec = { x: 260, y: 260 }

/** Deepest overlap (mm) between the ball and any obstacle standing in its way, 0 when free. */
export function maxPenetration(state: GameState): number {
  const { x, y } = state.ball
  const capsules = [
    ...TABLE.colliders.map((collider) => collider.capsule),
    ...TABLE.ports.filter((port) => state.ports[port.id]).map((port) => port.capsule),
    ...TABLE.gates
      .filter((gate) => dot(sub({ x, y }, gate.capsule.a), gate.blockingNormal) > 0)
      .map((gate) => gate.capsule),
  ]
  const obstacles = capsules.reduce(
    (deepest, capsule) => Math.max(deepest, capsuleContact(x, y, capsule, TABLE.ballRadius)?.depth ?? 0),
    0,
  )
  return (['left', 'right'] as const).reduce((deepest, side) => {
    const contact = flipperContact(x, y, TABLE.flippers[side], state.flippers[side].angle, TABLE.ballRadius)
    return Math.max(deepest, contact?.depth ?? 0)
  }, obstacles)
}

/** True while the ball centre is within the table outline (or lost past the bottom). */
export function isInsideTable(state: GameState): boolean {
  const { x, y } = state.ball
  if (x < 0 || x > TABLE.width || y < 0) return false
  return y >= ARCH_CENTER.y || distance({ x, y }, ARCH_CENTER) <= 260
}
