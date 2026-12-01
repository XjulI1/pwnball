import { flipperAxis, TABLE, type FlipperSpec } from '../table/table'
import type { FlipperSide, FlipperState, GameEvent, GameState, Vec } from '../types'
import { closestOnSegment } from '../vector'
import type { Contact } from './capsule'
import { RESTITUTION, WALL_HIT_THRESHOLD } from './constants'
import { resolveContact } from './contact'

const SIDES: readonly FlipperSide[] = ['left', 'right']

/** Turns a flipper towards its raised or rest angle for `dt` seconds, stopping at the end stop. */
export function rotateFlipper(flipper: FlipperState, spec: FlipperSpec, pressed: boolean, dt: number): void {
  const target = pressed ? spec.raisedAngle : spec.restAngle
  const speed = pressed ? spec.raiseSpeed : spec.lowerSpeed
  const gap = target - flipper.angle
  const step = Math.sign(gap) * Math.min(Math.abs(gap), speed * dt)
  flipper.angle += step
  flipper.angularVelocity = step / dt
}

/** Contact between the ball and a tapered flipper at `angle`, or `null`. */
export function flipperContact(
  x: number,
  y: number,
  spec: FlipperSpec,
  angle: number,
  ballRadius: number,
): (Contact & { radius: number }) | null {
  const { pivot, tip } = flipperAxis(spec, angle)
  const closest = closestOnSegment({ x, y }, pivot, tip)
  const radius = spec.baseRadius + (spec.tipRadius - spec.baseRadius) * closest.t
  const dx = x - closest.x
  const dy = y - closest.y
  const distance = Math.hypot(dx, dy)
  const reach = ballRadius + radius
  if (distance >= reach) return null
  const normal = distance > 0 ? { x: dx / distance, y: dy / distance } : { x: Math.sin(angle), y: -Math.cos(angle) }
  return { normal, depth: reach - distance, point: { x: closest.x, y: closest.y }, t: closest.t, radius }
}

/** Velocity of the flipper surface at a point, given its angular velocity. */
export function surfaceVelocity(spec: FlipperSpec, flipper: FlipperState, point: Vec): Vec {
  const omega = flipper.angularVelocity
  return { x: -omega * (point.y - spec.pivot.y), y: omega * (point.x - spec.pivot.x) }
}

/** Turns both flippers for one substep. */
export function rotateFlippers(state: GameState, pressed: Record<FlipperSide, boolean>, dt: number): void {
  for (const side of SIDES) rotateFlipper(state.flippers[side], TABLE.flippers[side], pressed[side], dt)
}

/** Bounces the ball off both flippers, adding the velocity of their surface. */
export function resolveFlippers(state: GameState, events: GameEvent[]): void {
  const { ball } = state
  for (const side of SIDES) {
    const spec = TABLE.flippers[side]
    const flipper = state.flippers[side]
    const contact = flipperContact(ball.x, ball.y, spec, flipper.angle, TABLE.ballRadius)
    if (!contact) continue
    const surfacePoint = {
      x: contact.point.x + contact.normal.x * contact.radius,
      y: contact.point.y + contact.normal.y * contact.radius,
    }
    const approach = resolveContact(ball, contact, RESTITUTION.flipper, surfaceVelocity(spec, flipper, surfacePoint))
    if (approach >= WALL_HIT_THRESHOLD) events.push({ type: 'wallHit', material: 'flipper', speed: approach })
  }
}
