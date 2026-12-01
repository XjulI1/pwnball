import { describe, expect, it } from 'vitest'
import { buttonFor, commandFor, createKeyboardState, nudgeFor } from './keyboard'

describe('game keys', () => {
  it.each([
    ['ShiftLeft', 'left'],
    ['ArrowLeft', 'left'],
    ['KeyZ', 'left'],
    ['ShiftRight', 'right'],
    ['ArrowRight', 'right'],
    ['Slash', 'right'],
    ['Space', 'launch'],
    ['ArrowDown', 'launch'],
    ['Enter', 'launch'],
  ])('maps %s to the %s button', (code, button) => {
    expect(buttonFor(code)).toBe(button)
  })

  it('pauses on P and Escape', () => {
    expect(commandFor('KeyP')).toBe('pause')
    expect(commandFor('Escape')).toBe('pause')
    expect(commandFor('Space')).toBeNull()
  })

  it.each([
    ['KeyX', 'left'],
    ['Period', 'right'],
    ['ArrowUp', 'up'],
  ])('nudges with %s towards %s', (code, direction) => {
    expect(nudgeFor(code)).toBe(direction)
    expect(buttonFor(code)).toBeNull()
  })

  it('ignores an unknown key', () => {
    expect(nudgeFor('KeyQ')).toBeNull()
    const keyboard = createKeyboardState()
    expect(buttonFor('KeyQ')).toBeNull()
    expect(commandFor('KeyQ')).toBeNull()
    expect(keyboard.press('KeyQ')).toBe(false)
    expect(keyboard.input()).toEqual({ left: false, right: false, launch: false })
  })
})

describe('held keys', () => {
  it('keeps a flipper up while one of its keys is held', () => {
    const keyboard = createKeyboardState()
    keyboard.press('ShiftLeft')
    keyboard.press('ArrowLeft')
    keyboard.release('ShiftLeft')
    expect(keyboard.input().left).toBe(true)
    keyboard.release('ArrowLeft')
    expect(keyboard.input().left).toBe(false)
  })

  it('releases every button at once', () => {
    const keyboard = createKeyboardState()
    keyboard.press('Space')
    keyboard.press('Slash')
    keyboard.clear()
    expect(keyboard.input()).toEqual({ left: false, right: false, launch: false })
  })
})
