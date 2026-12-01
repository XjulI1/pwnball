import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { createControls } from '../game/controls'
import PauseOverlay from './overlays/PauseOverlay.vue'
import ResumeCountdown from './overlays/ResumeCountdown.vue'
import TouchLayer from './TouchLayer.vue'

function pointer(type: string, pointerId: number, clientX: number): PointerEvent {
  return new PointerEvent(type, { pointerId, clientX, bubbles: true, cancelable: true })
}

function mountLayer(ballReady = false, rolling = false) {
  const controls = createControls()
  const wrapper = mount(TouchLayer, { props: { controls, ballReady, rolling }, attachTo: document.body })
  const layer = wrapper.get('[data-test="touch-layer"]').element as HTMLElement
  layer.getBoundingClientRect = () => ({ left: 0, top: 0, width: 400, height: 800, right: 400, bottom: 800, x: 0, y: 0, toJSON: () => ({}) })
  return { controls, wrapper, layer }
}

afterEach(() => {
  document.body.innerHTML = ''
})

describe('TouchLayer', () => {
  it('raises the flipper of each half under its finger', () => {
    const { controls, layer } = mountLayer()
    layer.dispatchEvent(pointer('pointerdown', 1, 80))
    layer.dispatchEvent(pointer('pointerdown', 2, 320))
    expect(controls.input()).toMatchObject({ left: true, right: true })
    layer.dispatchEvent(pointer('pointerup', 1, 80))
    expect(controls.input()).toMatchObject({ left: false, right: true })
    layer.dispatchEvent(pointer('pointercancel', 2, 320))
    expect(controls.input()).toMatchObject({ left: false, right: false })
  })

  it('shows the launch button only while the ball waits, and holds the plunger without the right flipper', async () => {
    expect(mountLayer(false).wrapper.find('[data-test="launch"]').exists()).toBe(false)
    const { controls, wrapper } = mountLayer(true)
    const button = wrapper.get('[data-test="launch"]').element
    button.dispatchEvent(pointer('pointerdown', 5, 380))
    expect(controls.input()).toMatchObject({ left: false, right: false, launch: true })
    button.dispatchEvent(pointer('pointerup', 5, 380))
    expect(controls.input().launch).toBe(false)
  })

  it('shows the nudge button while the ball rolls and nudges once without the left flipper', () => {
    expect(mountLayer(false, false).wrapper.find('[data-test="nudge"]').exists()).toBe(false)
    const { controls, wrapper } = mountLayer(false, true)
    wrapper.get('[data-test="nudge"]').element.dispatchEvent(pointer('pointerdown', 4, 30))
    expect(controls.input()).toEqual({ left: false, right: false, launch: false, nudge: 'up' })
    expect(controls.input().nudge).toBeNull()
  })

  it('keeps the page still under the fingers', () => {
    const { layer } = mountLayer()
    expect(layer.classList.contains('touch-layer')).toBe(true)
    const menu = new MouseEvent('contextmenu', { bubbles: true, cancelable: true })
    layer.dispatchEvent(menu)
    expect(menu.defaultPrevented).toBe(true)
  })
})

describe('PauseOverlay', () => {
  it('resumes on its button or Enter, and abandons on its button', async () => {
    const wrapper = mount(PauseOverlay, { attachTo: document.body })
    await wrapper.get('[data-test="resume"]').trigger('click')
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Enter', cancelable: true }))
    expect(wrapper.emitted('resume')).toHaveLength(2)
    await wrapper.get('[data-test="abandon"]').trigger('click')
    expect(wrapper.emitted('abandon')).toHaveLength(1)
    wrapper.unmount()
  })
})

describe('ResumeCountdown', () => {
  it('shows the current digit', () => {
    expect(mount(ResumeCountdown, { props: { value: 2 } }).text()).toBe('2')
  })
})
