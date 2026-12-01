import { seedRng } from './rng'
import { drawSkillLane, initialRules } from './rules/state'
import { TABLE } from './table/table'
import type { Ball, GameState } from './types'

/** Balls played in a game. */
export const BALLS_PER_GAME = 3

/** A still ball resting on the plunger head. */
export function ballOnPlunger(): Ball {
  return { ...TABLE.plunger.ballStart, vx: 0, vy: 0, heldTicks: 0, saucerArmed: true }
}

/** New game for a seed: ball 1 on the plunger, flippers down, ports up, score 0. */
export function createGame(seed: number): GameState {
  const skill = drawSkillLane(seedRng(seed))
  return {
    tickCount: 0,
    phase: 'playing',
    phaseTicksLeft: 0,
    ballNumber: 1,
    score: 0,
    rngState: skill.rngState,
    ball: ballOnPlunger(),
    flippers: {
      left: { angle: TABLE.flippers.left.restAngle, angularVelocity: 0 },
      right: { angle: TABLE.flippers.right.restAngle, angularVelocity: 0 },
    },
    buttons: { left: false, right: false, launch: false },
    plungerTicks: 0,
    ports: { '22': true, '80': true, '443': true },
    portsResetTicks: 0,
    occupiedSensors: [],
    rules: initialRules(skill.lane),
  }
}
