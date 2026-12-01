import { describe, expect, it } from 'vitest'
import { gameWith } from './testing/builders'
import { eventsOf, runTicks, ticksOf } from './testing/run'

const LEFT = { left: true, right: false, launch: false }

describe('losing the ball', () => {
  it('loses a ball dropped between the flippers', () => {
    const run = runTicks(gameWith({ ball: { x: 243, y: 900 } }), 120, undefined, (state) => state.phase !== 'playing')
    expect(eventsOf(run, 'ballLost')).toEqual([{ type: 'ballLost', ballNumber: 1 }])
    expect(run.state.phase).toBe('ballLost')
    expect(run.state.phaseTicksLeft).toBe(120)
  })

  it('loses a ball rolling down the right outlane', () => {
    const run = runTicks(gameWith({ ball: { x: 464, y: 760 } }), 120, undefined, (state) => state.phase !== 'playing')
    expect(run.state.phase).toBe('ballLost')
  })

  it('stops simulating the lost ball', () => {
    const lost = gameWith({ phase: 'ballLost', phaseTicksLeft: 120, ball: { x: 243, y: 1080 }, velocity: { x: 0, y: 900 } })
    expect(runTicks(lost, 30).state.ball).toEqual(lost.ball)
  })

  it('ignores the flipper buttons during the end-of-ball pause', () => {
    const lost = gameWith({ phase: 'ballLost', phaseTicksLeft: 120, raised: ['left'] })
    const run = runTicks(lost, 10, LEFT)
    expect(run.state.flippers.left.angle).toBeCloseTo(Math.PI / 6, 9)
    expect(eventsOf(run, 'flipperMoved')).toEqual([])
  })
})

describe('next ball and game over', () => {
  it('puts ball 2 on the plunger after 120 ticks, keeping the score and the ports', () => {
    const lost = gameWith({
      phase: 'ballLost',
      phaseTicksLeft: 120,
      ball: { x: 243, y: 1080 },
      score: 4200,
      ports: { '80': false },
    })
    expect(runTicks(lost, 119).state.phase).toBe('ballLost')
    const run = runTicks(lost, 120)
    expect(run.state.phase).toBe('playing')
    expect(run.state.ballNumber).toBe(2)
    expect(run.state.ball).toEqual({ x: 503, y: 1016.5, vx: 0, vy: 0, heldTicks: 0, saucerArmed: true })
    expect(ticksOf(run, 'ballReady')).toEqual([120])
    expect(eventsOf(run, 'ballReady')).toEqual([{ type: 'ballReady', ballNumber: 2 }])
    expect(run.state.score).toBe(4200)
    expect(run.state.ports['80']).toBe(false)
  })

  it('ends the game after the third ball', () => {
    const lost = gameWith({ phase: 'ballLost', phaseTicksLeft: 120, ballNumber: 3, score: 9100 })
    const run = runTicks(lost, 120)
    expect(run.state.phase).toBe('gameOver')
    expect(eventsOf(run, 'gameOver')).toEqual([{ type: 'gameOver', score: 9100 }])
  })
})
