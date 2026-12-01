import { TABLE } from '../table/table'
import type { GameEvent, GameState, Vec } from '../types'

const SPINNER_SPEED_PER_TURN = 400
const SPINNER_MAX_TURNS = 12

/** Reports each lane sensor the ball centre has just entered, and forgets those it has left. */
export function updateSensors(state: GameState, events: GameEvent[]): void {
  const { ball } = state
  for (const sensor of TABLE.sensors) {
    const inside = Math.hypot(ball.x - sensor.center.x, ball.y - sensor.center.y) < sensor.radius
    const occupied = state.occupiedSensors.includes(sensor.id)
    if (inside && !occupied) {
      state.occupiedSensors.push(sensor.id)
      events.push({ type: 'laneEntered', lane: sensor.id })
    } else if (!inside && occupied) {
      state.occupiedSensors = state.occupiedSensors.filter((id) => id !== sensor.id)
    }
  }
}

/** Spins the spinner when the ball crossed its line between `from` and its current position. */
export function spinSpinner(state: GameState, from: Vec, events: GameEvent[]): void {
  const { ball } = state
  const { y, xMin, xMax } = TABLE.spinner
  if (from.y < y === ball.y < y) return
  if (ball.x < xMin || ball.x > xMax) return
  const turns = Math.min(SPINNER_MAX_TURNS, Math.floor(Math.hypot(ball.vx, ball.vy) / SPINNER_SPEED_PER_TURN))
  if (turns >= 1) events.push({ type: 'spinnerSpun', turns })
}
