import { createGame } from '../setup'
import { TABLE } from '../table/table'
import type { Buttons, FlipperSide, GameState, Phase, PortId, RulesState, Vec } from '../types'

export type GameOptions = {
  seed?: number
  ball?: Vec
  velocity?: Vec
  raised?: FlipperSide[]
  ports?: Partial<Record<PortId, boolean>>
  phase?: Phase
  phaseTicksLeft?: number
  ballNumber?: number
  score?: number
  buttons?: Partial<Buttons>
  rules?: Partial<RulesState>
}

/** A new game with the ball, flippers, ports, phase and counters set as requested. */
export function gameWith(options: GameOptions = {}): GameState {
  const state = createGame(options.seed ?? 1)
  if (options.ball) Object.assign(state.ball, options.ball)
  if (options.velocity) Object.assign(state.ball, { vx: options.velocity.x, vy: options.velocity.y })
  for (const side of options.raised ?? []) {
    state.flippers[side].angle = TABLE.flippers[side].raisedAngle
    state.buttons[side] = true
  }
  Object.assign(state.ports, options.ports ?? {})
  Object.assign(state.buttons, options.buttons ?? {})
  Object.assign(state.rules, options.rules ?? {})
  if (options.phase) state.phase = options.phase
  if (options.phaseTicksLeft !== undefined) state.phaseTicksLeft = options.phaseTicksLeft
  if (options.ballNumber !== undefined) state.ballNumber = options.ballNumber
  if (options.score !== undefined) state.score = options.score
  return state
}

/** Velocity of the given speed towards an angle in degrees (clockwise from +x). */
export function velocityTowards(angleDeg: number, speed: number): Vec {
  const angle = (angleDeg * Math.PI) / 180
  return { x: speed * Math.cos(angle), y: speed * Math.sin(angle) }
}
