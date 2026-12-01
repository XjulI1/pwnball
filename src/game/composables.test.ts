import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h } from 'vue'
import { useAutoPause } from './useAutoPause'
import { useScreenKeys } from './useScreenKeys'
import { useWindowSize } from './useWindowSize'

function host(setup: () => void) {
  return mount(defineComponent({ setup: () => (setup(), () => h('div')) }), { attachTo: document.body })
}

function press(code: string, repeat = false): KeyboardEvent {
  const event = new KeyboardEvent('keydown', { code, repeat, cancelable: true })
  window.dispatchEvent(event)
  return event
}

afterEach(() => {
  document.body.innerHTML = ''
})

describe('useAutoPause', () => {
  it('pauses when the page is hidden or the window loses the focus', () => {
    const pause = vi.fn()
    const wrapper = host(() => useAutoPause(pause))
    Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true })
    document.dispatchEvent(new Event('visibilitychange'))
    window.dispatchEvent(new Event('blur'))
    expect(pause).toHaveBeenCalledTimes(2)
    wrapper.unmount()
    window.dispatchEvent(new Event('blur'))
    expect(pause).toHaveBeenCalledTimes(2)
    Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true })
  })
})

describe('useScreenKeys', () => {
  it('confirms on Enter and Space, goes back on Escape, and ignores repeats', () => {
    const confirm = vi.fn()
    const escape = vi.fn()
    const wrapper = host(() => useScreenKeys({ confirm, escape }))
    expect(press('Enter').defaultPrevented).toBe(true)
    press('Space')
    press('Enter', true)
    press('Escape')
    press('KeyQ')
    expect(confirm).toHaveBeenCalledTimes(2)
    expect(escape).toHaveBeenCalledTimes(1)
    wrapper.unmount()
    press('Enter')
    expect(confirm).toHaveBeenCalledTimes(2)
  })
})

describe('useScreenKeys in a text field', () => {
  it('leaves Enter, Space and Escape to a text field, and Enter and Space to a focused button', () => {
    const confirm = vi.fn()
    const escape = vi.fn()
    const wrapper = host(() => useScreenKeys({ confirm, escape }))
    const input = document.createElement('input')
    const button = document.createElement('button')
    document.body.append(input, button)
    for (const code of ['Enter', 'Space', 'Escape']) input.dispatchEvent(new KeyboardEvent('keydown', { code, bubbles: true, cancelable: true }))
    const onButton = new KeyboardEvent('keydown', { code: 'Enter', bubbles: true, cancelable: true })
    button.dispatchEvent(onButton)
    expect(confirm).not.toHaveBeenCalled()
    expect(escape).not.toHaveBeenCalled()
    expect(onButton.defaultPrevented).toBe(false)
    button.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape', bubbles: true, cancelable: true }))
    press('Enter')
    expect(escape).toHaveBeenCalledTimes(1)
    expect(confirm).toHaveBeenCalledTimes(1)
    wrapper.unmount()
  })
})

describe('useWindowSize', () => {
  it('follows the window size', async () => {
    let size: ReturnType<typeof useWindowSize> | null = null
    host(() => {
      size = useWindowSize()
    })
    Object.defineProperty(window, 'innerWidth', { value: 390, configurable: true })
    Object.defineProperty(window, 'innerHeight', { value: 844, configurable: true })
    window.dispatchEvent(new Event('resize'))
    expect(size!.width.value).toBe(390)
    expect(size!.height.value).toBe(844)
  })
})
