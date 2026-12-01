import { describe, expect, it } from 'vitest'
import { createGame, type GameState } from '../engine'
import type { TimedEvent } from '../loop/frameDriver'
import { createGameSession, type Schedule } from './session'

function manualClock() {
  let now = 0
  let tasks: { at: number; run: () => void; cancelled: boolean }[] = []
  const schedule: Schedule = (run, delayMs) => {
    const task = { at: now + delayMs, run, cancelled: false }
    tasks.push(task)
    return () => {
      task.cancelled = true
    }
  }
  const advance = (ms: number) => {
    const end = now + ms
    for (;;) {
      const due = tasks.filter((task) => !task.cancelled && task.at <= end).sort((a, b) => a.at - b.at)[0]
      if (!due) break
      now = due.at
      due.cancelled = true
      due.run()
    }
    now = end
    tasks = tasks.filter((task) => !task.cancelled)
  }
  return { schedule, advance }
}

function lastBall(): GameState {
  return { ...createGame(9), phase: 'ballLost', phaseTicksLeft: 1, ballNumber: 3, score: 42000 }
}

describe('game session', () => {
  it('starts a new game from a fresh seed each time', () => {
    const first = createGameSession()
    const second = createGameSession()
    expect(first.seed).not.toBe(second.seed)
    expect(first.feed.driver.current.tickCount).toBe(0)
    expect(first.status.value).toBe('playing')
  })

  it('sends the merged buttons to the next tick', () => {
    const session = createGameSession({ seed: 1 })
    session.controls.pressKey('ShiftLeft')
    session.controls.touchDown(1, 'right')
    session.feed.advance(0)
    session.feed.advance(17)
    const { flippers } = session.feed.driver.current
    expect(flippers.left.angularVelocity).toBeLessThan(0)
    expect(flippers.right.angularVelocity).toBeGreaterThan(0)
  })

  it('publishes the panel only when it changes, with the hint of the input mode', () => {
    const session = createGameSession({ seed: 1 })
    const first = session.panel.value
    expect(first).toMatchObject({ score: 0, ballNumber: 1, hint: 'Maintiens Espace pour lancer', ballReady: true, ballRolling: false })
    session.feed.advance(0)
    session.feed.advance(17)
    expect(session.panel.value).toBe(first)
    session.controls.touchDown(1, 'left')
    session.feed.advance(34)
    expect(session.panel.value.hint).toBe('Maintiens Lancer')
  })

  it('gives the touch hint from the start on a touch screen', () => {
    expect(createGameSession({ seed: 1, inputMode: 'touch' }).panel.value.hint).toBe('Maintiens Lancer')
  })

  it('hands the events of each frame to its listeners until they unsubscribe', () => {
    const session = createGameSession({ seed: 1 })
    const received: TimedEvent[] = []
    const unsubscribe = session.onEvents((events) => received.push(...events))
    session.controls.pressKey('Space')
    for (let now = 0; now <= 400; now += 16) session.feed.advance(now)
    session.controls.releaseKey('Space')
    session.feed.advance(420)
    expect(received.some((entry) => entry.event.type === 'ballLaunched')).toBe(true)
    const count = received.length
    unsubscribe()
    session.controls.pressKey('ShiftLeft')
    session.feed.advance(440)
    expect(received).toHaveLength(count)
  })

  it('stops the engine while paused and resumes after a 3-2-1 countdown at the same tick', () => {
    const clock = manualClock()
    const session = createGameSession({ seed: 1, schedule: clock.schedule })
    session.feed.advance(0)
    session.feed.advance(100)
    const tick = session.feed.driver.current.tickCount
    session.pause()
    expect(session.status.value).toBe('paused')
    session.feed.advance(2000)
    expect(session.feed.driver.current.tickCount).toBe(tick)
    session.resume()
    expect(session.status.value).toBe('resuming')
    expect(session.countdown.value).toBe(3)
    clock.advance(500)
    expect(session.countdown.value).toBe(2)
    clock.advance(500)
    expect(session.countdown.value).toBe(1)
    session.feed.advance(3000)
    expect(session.feed.driver.current.tickCount).toBe(tick)
    clock.advance(500)
    expect(session.status.value).toBe('playing')
    expect(session.countdown.value).toBeNull()
    session.feed.advance(3600)
    expect(session.feed.driver.current.tickCount).toBe(tick)
    session.feed.advance(3650)
    expect(session.feed.driver.current.tickCount).toBe(tick + 3)
  })

  it('goes back to pause when P is pressed during the countdown', () => {
    const clock = manualClock()
    const session = createGameSession({ seed: 1, schedule: clock.schedule })
    session.pause()
    session.resume()
    clock.advance(600)
    session.togglePause()
    expect(session.status.value).toBe('paused')
    expect(session.countdown.value).toBeNull()
    clock.advance(2000)
    expect(session.status.value).toBe('paused')
  })

  it('ends 1.5 s after the game over with the final score', () => {
    const clock = manualClock()
    const session = createGameSession({ initial: lastBall(), schedule: clock.schedule })
    session.feed.advance(0)
    session.feed.advance(17)
    expect(session.feed.driver.current.phase).toBe('gameOver')
    clock.advance(1400)
    expect(session.status.value).toBe('playing')
    clock.advance(100)
    expect(session.status.value).toBe('over')
    expect(session.finalScore.value).toBe(42000)
  })

  it('stops everything when abandoned', () => {
    const clock = manualClock()
    const session = createGameSession({ seed: 1, schedule: clock.schedule })
    session.pause()
    session.resume()
    session.abandon()
    clock.advance(5000)
    expect(session.status.value).not.toBe('playing')
    expect(session.feed.driver.paused).toBe(true)
  })
})
