import type { GameState } from '../engine'
import { createFrameDriver, type Frame, type FrameDriver, type FrameDriverOptions } from '../loop/frameDriver'
import { createLampBoard, recordEvents, type LampBoard } from './lamps'

/** A frame to draw: the two last states, the interpolation, the tick time and the lamps. */
export type SceneFrame = Frame & { time: number; lamps: LampBoard }

/** The game as the scene sees it: advanced once per rendered frame, read by every part. */
export type TableFeed = {
  readonly driver: FrameDriver
  readonly latest: SceneFrame
  advance(nowMs: number): SceneFrame
  reset(state: GameState): void
}

function frameTime(frame: Frame): number {
  return frame.previous.tickCount + (frame.current.tickCount - frame.previous.tickCount) * frame.alpha
}

/** Frame driver options, plus a listener told after each frame is advanced. */
export type TableFeedOptions = FrameDriverOptions & { onFrame?: (frame: SceneFrame) => void }

/** Wraps a frame driver and keeps the lamp board up to date with its events. */
export function createTableFeed(options: TableFeedOptions): TableFeed {
  let lamps = createLampBoard()
  const driver = createFrameDriver({
    ...options,
    onEvents: (events) => {
      lamps = recordEvents(lamps, events)
      options.onEvents?.(events)
    },
  })
  let latest: SceneFrame = { previous: options.initial, current: options.initial, alpha: 0, time: 0, lamps }
  return {
    driver,
    get latest() {
      return latest
    },
    advance(nowMs) {
      const frame = driver.frame(nowMs)
      latest = { ...frame, time: frameTime(frame), lamps }
      options.onFrame?.(latest)
      return latest
    },
    reset(state) {
      driver.reset(state)
      lamps = createLampBoard()
      latest = { previous: state, current: state, alpha: 0, time: state.tickCount, lamps }
    },
  }
}
