import { fireBumper } from './elements/bumpers'
import { resolvePorts } from './elements/ports'
import { catchInSaucer } from './elements/saucer'
import { spinSpinner, updateSensors } from './elements/sensors'
import { fireSlingshot } from './elements/slingshots'
import { checkBallLost } from './lifecycle'
import { integrateBall } from './physics/ball'
import { boundsOf, capsuleContact, isWithin } from './physics/capsule'
import { RESTITUTION, TARGET_THRESHOLD, WALL_HIT_THRESHOLD } from './physics/constants'
import { resolveContact } from './physics/contact'
import { resolveFlippers, rotateFlippers } from './physics/flippers'
import { crossedGates, resolveGates } from './physics/gates'
import { TABLE, type Collider } from './table/table'
import type { GameEvent, GameInput, GameState } from './types'
import { SUBSTEP_SECONDS } from './units'

const CONTACT_PASSES = 2
const BOUNDED_COLLIDERS = TABLE.colliders.map((collider) => ({ collider, bounds: boundsOf(collider.capsule, TABLE.ballRadius) }))

/** Advances the game by one substep of 1/600 s, appending what happened to `events`. */
export function runSubstep(state: GameState, input: GameInput, events: GameEvent[]): void {
  rotateFlippers(state, input, SUBSTEP_SECONDS)
  const { ball } = state
  if (ball.heldTicks > 0) return
  const from = { x: ball.x, y: ball.y }
  integrateBall(ball, SUBSTEP_SECONDS)
  for (let pass = 0; pass < CONTACT_PASSES; pass += 1) {
    resolveColliders(state, events)
    resolvePorts(state, events)
    resolveGates(state, events)
    resolveFlippers(state, events)
  }
  for (const gate of crossedGates(from, ball)) {
    events.push(gate.id === 'shooterLane' ? { type: 'shooterLaneExited' } : { type: 'orbitCompleted' })
  }
  spinSpinner(state, from, events)
  catchInSaucer(state, events)
  updateSensors(state, events)
  checkBallLost(state, events)
}

function resolveColliders(state: GameState, events: GameEvent[]): void {
  const { ball } = state
  for (const { collider, bounds } of BOUNDED_COLLIDERS) {
    if (!isWithin(ball.x, ball.y, bounds)) continue
    const contact = capsuleContact(ball.x, ball.y, collider.capsule, TABLE.ballRadius)
    if (!contact) continue
    const approach = resolveContact(ball, contact, RESTITUTION[collider.capsule.material])
    switch (collider.kind) {
      case 'bumper':
        fireBumper(ball, collider.id, contact.normal, approach, events)
        break
      case 'slingFace':
        if (!fireSlingshot(ball, collider.side, collider.normal, approach, events)) reportImpact(collider, approach, events)
        break
      case 'patch':
        if (approach >= TARGET_THRESHOLD) events.push({ type: 'patchHit', id: collider.id })
        else reportImpact(collider, approach, events)
        break
      case 'server':
        if (approach >= TARGET_THRESHOLD) events.push({ type: 'serverHit', id: collider.id })
        else reportImpact(collider, approach, events)
        break
      case 'wall':
        reportImpact(collider, approach, events)
    }
  }
}

function reportImpact(collider: Collider, approach: number, events: GameEvent[]): void {
  if (approach >= WALL_HIT_THRESHOLD) {
    events.push({ type: 'wallHit', material: collider.capsule.material, speed: approach })
  }
}
