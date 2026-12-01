import { capsuleContact } from '../physics/capsule'
import { RESTITUTION, TARGET_THRESHOLD, WALL_HIT_THRESHOLD } from '../physics/constants'
import { resolveContact } from '../physics/contact'
import { TABLE } from '../table/table'
import type { GameEvent, GameState } from '../types'
import { secondsToTicks } from '../units'

/** Delay before a fallen bank stands up again, in ticks. */
export const PORTS_RESET_TICKS = secondsToTicks(1)

/** Drops the standing ports hit hard enough and bounces the ball off the others. */
export function resolvePorts(state: GameState, events: GameEvent[]): void {
  const { ball } = state
  for (const port of TABLE.ports) {
    if (!state.ports[port.id]) continue
    const contact = capsuleContact(ball.x, ball.y, port.capsule, TABLE.ballRadius)
    if (!contact) continue
    const approach = -(ball.vx * contact.normal.x + ball.vy * contact.normal.y)
    if (approach >= TARGET_THRESHOLD) {
      dropPort(state, port.id, events)
      continue
    }
    const bounce = resolveContact(ball, contact, RESTITUTION.target)
    if (bounce >= WALL_HIT_THRESHOLD) events.push({ type: 'wallHit', material: 'target', speed: bounce })
  }
}

function dropPort(state: GameState, id: keyof GameState['ports'], events: GameEvent[]): void {
  state.ports[id] = false
  events.push({ type: 'portDropped', id })
  if (Object.values(state.ports).some((standing) => standing)) return
  events.push({ type: 'portBankCompleted' })
  state.portsResetTicks = PORTS_RESET_TICKS
}

/** Counts down to raising a completed bank, at the start of a tick. */
export function countDownPortsReset(state: GameState, events: GameEvent[]): void {
  if (state.portsResetTicks === 0) return
  state.portsResetTicks -= 1
  if (state.portsResetTicks > 0) return
  state.ports = { '22': true, '80': true, '443': true }
  events.push({ type: 'portsReset' })
}
