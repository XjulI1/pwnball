import { describe, expect, it } from 'vitest'
import { createControls } from './controls'

describe('controls', () => {
  it('merges the keyboard and the fingers', () => {
    const controls = createControls()
    controls.pressKey('ShiftLeft')
    controls.touchDown(1, 'right')
    expect(controls.input()).toMatchObject({ left: true, right: true, launch: false })
  })

  it('launches from the keyboard or the launch button', () => {
    const controls = createControls()
    controls.holdLaunchButton(true)
    expect(controls.input().launch).toBe(true)
    controls.holdLaunchButton(false)
    controls.pressKey('Space')
    expect(controls.input().launch).toBe(true)
  })

  it('remembers where the last command came from', () => {
    const controls = createControls()
    expect(controls.mode()).toBe('keyboard')
    controls.touchDown(1, 'left')
    expect(controls.mode()).toBe('touch')
    controls.pressKey('ArrowRight')
    expect(controls.mode()).toBe('keyboard')
    controls.holdLaunchButton(true)
    expect(controls.mode()).toBe('touch')
  })

  it('ignores unknown keys for the mode', () => {
    const controls = createControls()
    controls.touchDown(1, 'left')
    expect(controls.pressKey('KeyQ')).toBe(false)
    expect(controls.mode()).toBe('touch')
  })

  it('releases everything at once', () => {
    const controls = createControls()
    controls.pressKey('Space')
    controls.touchDown(1, 'left')
    controls.holdLaunchButton(true)
    controls.nudge('up', 'touch')
    controls.releaseAll()
    expect(controls.input()).toEqual({ left: false, right: false, launch: false, nudge: null })
  })

  it('passes a nudge once, on the next read', () => {
    const controls = createControls()
    controls.nudge('left', 'keyboard')
    expect(controls.input().nudge).toBe('left')
    expect(controls.input().nudge).toBeNull()
    controls.nudge('up', 'touch')
    expect(controls.mode()).toBe('touch')
  })
  it('can start in touch mode on a touch screen', () => {
    expect(createControls('touch').mode()).toBe('touch')
  })
})
