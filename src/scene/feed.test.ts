import { describe, expect, it } from 'vitest'
import { createGame } from '../engine'
import { createTableFeed } from './feed'
import { lampLevel } from './lamps'

describe('table feed', () => {
  it('advances the game and lights the shooter lamp on launch', () => {
    let held = true
    const feed = createTableFeed({ initial: createGame(1), readInput: () => ({ left: false, right: false, launch: held }) })
    for (let now = 0; now <= 500; now += 16) feed.advance(now)
    held = false
    const frame = feed.advance(520)
    expect(frame.current.tickCount).toBeGreaterThan(30)
    expect(lampLevel(frame.lamps, 'shooter', frame.current.tickCount, frame.current)).toBeGreaterThan(0.9)
  })

  it('starts over with dark lamps', () => {
    const feed = createTableFeed({ initial: createGame(1), readInput: () => ({ left: false, right: false, launch: false }) })
    feed.advance(0)
    feed.advance(300)
    feed.reset(createGame(2))
    expect(feed.latest.current.tickCount).toBe(0)
    expect(feed.latest.lamps.flashes).toEqual({})
  })
  it('tells a listener about each advanced frame', () => {
    const seen: number[] = []
    const feed = createTableFeed({
      initial: createGame(1),
      readInput: () => ({ left: false, right: false, launch: false }),
      onFrame: (frame) => seen.push(frame.current.tickCount),
    })
    feed.advance(0)
    feed.advance(50)
    expect(seen).toEqual([0, 3])
  })
})
