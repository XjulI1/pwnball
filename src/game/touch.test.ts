import { describe, expect, it } from 'vitest'
import { createTouchState } from './touch'

describe('touch state', () => {
  it('raises both flippers under two thumbs', () => {
    const touch = createTouchState()
    touch.down(1, 'left')
    touch.down(2, 'right')
    expect(touch.sides()).toEqual({ left: true, right: true })
  })

  it('drops the flipper of a lifted finger', () => {
    const touch = createTouchState()
    touch.down(1, 'left')
    touch.down(2, 'right')
    touch.up(1)
    expect(touch.sides()).toEqual({ left: false, right: true })
  })

  it('drops the flipper of a cancelled contact', () => {
    const touch = createTouchState()
    touch.down(7, 'right')
    touch.cancel(7)
    expect(touch.sides()).toEqual({ left: false, right: false })
  })

  it('keeps the side where the finger landed', () => {
    const touch = createTouchState()
    touch.down(3, 'left')
    touch.down(3, 'right')
    expect(touch.sides()).toEqual({ left: true, right: false })
  })

  it('keeps a flipper up while any finger stays on its side', () => {
    const touch = createTouchState()
    touch.down(1, 'left')
    touch.down(2, 'left')
    touch.up(1)
    expect(touch.sides().left).toBe(true)
    touch.clear()
    expect(touch.sides()).toEqual({ left: false, right: false })
  })
})
