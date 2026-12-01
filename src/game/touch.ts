import type { FlipperSide } from '../engine'

/** Fingers on the table and the flipper each one holds. */
export type TouchState = {
  down(pointerId: number, side: FlipperSide): void
  up(pointerId: number): void
  cancel(pointerId: number): void
  clear(): void
  sides(): Record<FlipperSide, boolean>
}

/** No finger on the table. */
export function createTouchState(): TouchState {
  const fingers = new Map<number, FlipperSide>()
  const holds = (side: FlipperSide) => [...fingers.values()].includes(side)
  return {
    down(pointerId, side) {
      if (!fingers.has(pointerId)) fingers.set(pointerId, side)
    },
    up(pointerId) {
      fingers.delete(pointerId)
    },
    cancel(pointerId) {
      fingers.delete(pointerId)
    },
    clear() {
      fingers.clear()
    },
    sides() {
      return { left: holds('left'), right: holds('right') }
    },
  }
}
