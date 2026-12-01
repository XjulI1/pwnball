import { describe, expect, it } from 'vitest'
import { seedRng } from './rng'
import { drawSkillLane } from './rules/state'
import { createGame } from './setup'
import { degToRad } from './units'

describe('createGame', () => {
  it('starts ball 1 of 3 on the plunger with everything at rest and the rules at their start', () => {
    const skill = drawSkillLane(seedRng(42))
    expect(createGame(42)).toEqual({
      tickCount: 0,
      phase: 'playing',
      phaseTicksLeft: 0,
      ballNumber: 1,
      score: 0,
      rngState: skill.rngState,
      ball: { x: 503, y: 1016.5, vx: 0, vy: 0, heldTicks: 0, saucerArmed: true },
      flippers: {
        left: { angle: degToRad(30), angularVelocity: 0 },
        right: { angle: degToRad(150), angularVelocity: 0 },
      },
      buttons: { left: false, right: false, launch: false },
      plungerTicks: 0,
      ports: { '22': true, '80': true, '443': true },
      portsResetTicks: 0,
      occupiedSensors: [],
      rules: {
        rank: 0,
        network: 1,
        intrusion: 0,
        progress: 0,
        litLanes: { P: false, W: false, N: false },
        multiplier: 1,
        bonus: 0,
        skillLane: skill.lane,
        skillTicksLeft: null,
        shieldTicksLeft: null,
        rollbackLit: true,
        patches: { A: false, B: false },
        extraBallLit: false,
        extraBalls: 0,
        warnings: 0,
        warningTicks: 0,
        tilted: false,
      },
    })
  })

  it('gives equal games for the same seed', () => {
    expect(createGame(7)).toEqual(createGame(7))
  })

  it('gives different generator states for different seeds', () => {
    expect(createGame(1).rngState).not.toBe(createGame(2).rngState)
  })

  it('offers the same skill shot lane for the same seed', () => {
    expect(createGame(5).rules.skillLane).toBe(createGame(5).rules.skillLane)
    const lanes = new Set(Array.from({ length: 30 }, (_, seed) => createGame(seed).rules.skillLane))
    expect(lanes.size).toBe(3)
  })
})
