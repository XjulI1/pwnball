import { TABLE, type Gate } from '../table/table'
import type { GameEvent, GameState, Vec } from '../types'
import { capsuleContact } from './capsule'
import { RESTITUTION, WALL_HIT_THRESHOLD } from './constants'
import { resolveContact } from './contact'

function side(point: Vec, gate: Gate): number {
  return (point.x - gate.capsule.a.x) * gate.blockingNormal.x + (point.y - gate.capsule.a.y) * gate.blockingNormal.y
}

function withinSpan(point: Vec, gate: Gate): boolean {
  const { a, b } = gate.capsule
  const dx = b.x - a.x
  const dy = b.y - a.y
  const t = ((point.x - a.x) * dx + (point.y - a.y) * dy) / (dx * dx + dy * dy)
  return t >= 0 && t <= 1
}

/** Bounces the ball off each gate whose blocking side it is on. */
export function resolveGates(state: GameState, events: GameEvent[]): void {
  const { ball } = state
  for (const gate of TABLE.gates) {
    if (side(ball, gate) <= 0) continue
    const contact = capsuleContact(ball.x, ball.y, gate.capsule, TABLE.ballRadius)
    if (!contact) continue
    const approach = resolveContact(ball, contact, RESTITUTION.rail)
    if (approach >= WALL_HIT_THRESHOLD) events.push({ type: 'wallHit', material: 'rail', speed: approach })
  }
}

/** Gates the ball went through, the allowed way, between two positions. */
export function crossedGates(from: Vec, to: Vec): Gate[] {
  return TABLE.gates.filter((gate) => side(from, gate) <= 0 && side(to, gate) > 0 && withinSpan(to, gate))
}
