import { flipperContact } from '../physics/flippers'
import { isBallOnPlunger } from '../physics/plunger'
import { nextRandom, seedRng } from '../rng'
import { TABLE } from '../table/table'
import type { FlipperSide, GameInput, GameState } from '../types'

const RELEASED: GameInput = { left: false, right: false, launch: false }
const REACH = 30
const SWEET_SPOT_FROM = 0.35

function worthFlipping(state: GameState, side: FlipperSide): boolean {
  const { ball } = state
  const spec = TABLE.flippers[side]
  const near = flipperContact(ball.x, ball.y, spec, state.flippers[side].angle, TABLE.ballRadius + REACH)
  return near !== null && near.t > SWEET_SPOT_FROM && ball.vy > -100
}

/** A player that plunges with a random strength and flips when the ball is over the useful part of a flipper. */
export function createAutopilot(seed: number): (state: GameState) => GameInput {
  let rngState = seedRng(seed)
  let plungeTicks = 0
  return (state) => {
    if (state.phase !== 'playing') return RELEASED
    const { ball } = state
    if (isBallOnPlunger(ball) && Math.abs(ball.vy) < 20) {
      if (plungeTicks === 0) {
        const draw = nextRandom(rngState)
        rngState = draw.state
        plungeTicks = 15 + Math.floor(draw.value * 46)
      }
      if (state.plungerTicks < plungeTicks) return { ...RELEASED, launch: true }
      plungeTicks = 0
      return RELEASED
    }
    return { left: worthFlipping(state, 'left'), right: worthFlipping(state, 'right'), launch: false }
  }
}

/** A fixed, seeded sequence of button states that toggle at random. */
export function scriptedInputs(seed: number, count: number): GameInput[] {
  let rngState = seedRng(seed)
  let current = { ...RELEASED }
  return Array.from({ length: count }, () => {
    const draw = nextRandom(rngState)
    rngState = draw.state
    if (draw.value < 0.08) current = { ...current, left: !current.left }
    else if (draw.value < 0.16) current = { ...current, right: !current.right }
    else if (draw.value < 0.2) current = { ...current, launch: !current.launch }
    return current
  })
}
