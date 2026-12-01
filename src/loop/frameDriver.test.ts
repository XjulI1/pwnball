import { describe, expect, it } from 'vitest'
import { createGame, type GameInput } from '../engine'
import { createFrameDriver, type TimedEvent } from './frameDriver'

const NONE: GameInput = { left: false, right: false, launch: false }

describe('frame driver', () => {
  it('plays due ticks and keeps the previous and current states', () => {
    let reads = 0
    const driver = createFrameDriver({ initial: createGame(1), readInput: () => (reads++, NONE) })
    driver.frame(1000)
    const frame = driver.frame(1050)
    expect(frame.current.tickCount).toBe(3)
    expect(frame.previous.tickCount).toBe(2)
    expect(frame.alpha).toBe(0)
    expect(reads).toBe(3)
  })

  it('hands over the events of the frame in order with their tick', () => {
    const received: TimedEvent[] = []
    let held = true
    const driver = createFrameDriver({
      initial: createGame(1),
      readInput: () => ({ ...NONE, launch: held }),
      onEvents: (events) => received.push(...events),
    })
    driver.frame(0)
    driver.frame(500)
    held = false
    driver.frame(520)
    const launch = received.find((entry) => entry.event.type === 'ballLaunched')
    expect(launch?.tick).toBe(driver.current.tickCount)
    expect(received.map((entry) => entry.tick)).toEqual([...received.map((entry) => entry.tick)].sort((a, b) => a - b))
  })

  it('plays nothing while paused and does not catch up after resuming', () => {
    const driver = createFrameDriver({ initial: createGame(1), readInput: () => NONE })
    driver.frame(0)
    driver.frame(100)
    const before = driver.current.tickCount
    driver.pause()
    expect(driver.paused).toBe(true)
    expect(driver.frame(1100).current.tickCount).toBe(before)
    driver.resume()
    expect(driver.frame(2100).current.tickCount).toBe(before)
    expect(driver.frame(2150).current.tickCount).toBe(before + 3)
  })

  it('starts over from a new game', () => {
    const driver = createFrameDriver({ initial: createGame(1), readInput: () => NONE })
    driver.frame(0)
    driver.frame(200)
    driver.reset(createGame(2))
    const frame = driver.frame(300)
    expect(frame.current.tickCount).toBe(0)
    expect(frame.previous).toBe(frame.current)
  })
})
