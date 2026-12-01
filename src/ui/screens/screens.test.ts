import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../../App.vue'
import { createGame, type GameState } from '../../engine'
import GameScreen from './GameScreen.vue'

const stubs = { TableScene: true }

function key(code: string): void {
  window.dispatchEvent(new KeyboardEvent('keydown', { code, cancelable: true }))
  window.dispatchEvent(new KeyboardEvent('keyup', { code, cancelable: true }))
}

function setWindow(width: number, height: number): void {
  Object.defineProperty(window, 'innerWidth', { value: width, configurable: true })
  Object.defineProperty(window, 'innerHeight', { value: height, configurable: true })
  window.dispatchEvent(new Event('resize'))
}

function lastBall(): GameState {
  return { ...createGame(3), phase: 'ballLost', phaseTicksLeft: 1, ballNumber: 3, score: 123400 }
}

let mounted: VueWrapper[] = []

function mountApp(): VueWrapper {
  const wrapper = mount(App, { global: { stubs }, attachTo: document.body })
  mounted.push(wrapper)
  return wrapper
}

beforeEach(() => {
  setWindow(1280, 800)
  window.localStorage?.clear()
})

afterEach(() => {
  for (const wrapper of mounted) wrapper.unmount()
  mounted = []
  vi.useRealTimers()
  document.body.innerHTML = ''
})

describe('home screen', () => {
  it('opens on the title, the play button and the controls help', () => {
    const wrapper = mountApp()
    expect(wrapper.get('[data-test="home-screen"]').text()).toContain('PWNBALL')
    expect(wrapper.find('[data-test="play"]').exists()).toBe(true)
    expect(wrapper.get('[data-test="help"]').text()).toContain('Lancer')
  })

  it('starts a new game on Enter', async () => {
    const wrapper = mountApp()
    key('Enter')
    await flushPromises()
    expect(wrapper.find('[data-test="game-screen"]').exists()).toBe(true)
    expect(wrapper.get('[data-test="score"]').text()).toBe('0')
    expect(wrapper.get('[data-test="ball"]').text()).toBe('Bille 1 / 3')
    expect(wrapper.get('[data-test="rank"]').text()).toBe('Script kiddie')
    expect(wrapper.get('[data-test="mission"]').text()).toBe('Reconnaissance · 0 / 5 · Couloir W')
    expect(wrapper.findAll('[data-test="mission-step"]')).toHaveLength(5)
    expect(wrapper.get('[data-test="sound"]').text()).toBe('Son')
    expect(wrapper.get('[data-test="record"]').text()).toBe('Record 0')
  })

  it('switches the sound button between Son and Muet with M', async () => {
    const wrapper = mountApp()
    await wrapper.get('[data-test="play"]').trigger('click')
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'm', code: 'Semicolon', cancelable: true }))
    await flushPromises()
    expect(wrapper.get('[data-test="sound"]').text()).toBe('Muet')
    expect(wrapper.find('[data-test="pause-overlay"]').exists()).toBe(false)
    await wrapper.get('[data-test="sound"]').trigger('click')
    expect(wrapper.get('[data-test="sound"]').text()).toBe('Son')
  })
})

describe('game screen', () => {
  it('passes a nudge key once to the next tick', () => {
    const wrapper = mount(GameScreen, { global: { stubs }, attachTo: document.body })
    mounted.push(wrapper)
    const { session } = wrapper.vm as unknown as { session: { controls: { input(): { nudge?: string | null } } } }
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowUp', cancelable: true }))
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowUp', repeat: true, cancelable: true }))
    expect(session.controls.input().nudge).toBe('up')
    expect(session.controls.input().nudge).toBeNull()
  })

  it('puts the panel beside the table on a wide window and above it on a tall one', async () => {
    const wrapper = mount(GameScreen, { global: { stubs }, attachTo: document.body })
    mounted.push(wrapper)
    expect(wrapper.get('[data-test="side-panel"]').attributes('data-placement')).toBe('side')
    setWindow(390, 844)
    await flushPromises()
    expect(wrapper.get('[data-test="side-panel"]').attributes('data-placement')).toBe('top')
  })

  it('pauses on P and on the panel button, and abandons to the home screen', async () => {
    const wrapper = mountApp()
    await wrapper.get('[data-test="play"]').trigger('click')
    key('KeyP')
    await flushPromises()
    expect(wrapper.find('[data-test="pause-overlay"]').exists()).toBe(true)
    await wrapper.get('[data-test="abandon"]').trigger('click')
    expect(wrapper.find('[data-test="home-screen"]').exists()).toBe(true)
    await wrapper.get('[data-test="play"]').trigger('click')
    await wrapper.get('[data-test="pause"]').trigger('click')
    expect(wrapper.find('[data-test="pause-overlay"]').exists()).toBe(true)
  })

  it('announces the end of the game with the final score', async () => {
    vi.useFakeTimers()
    const wrapper = mount(GameScreen, { props: { options: { initial: lastBall() } }, global: { stubs }, attachTo: document.body })
    mounted.push(wrapper)
    const { session } = wrapper.vm as unknown as { session: { feed: { advance(now: number): void } } }
    session.feed.advance(0)
    session.feed.advance(17)
    vi.advanceTimersByTime(1500)
    await flushPromises()
    expect(wrapper.emitted('over')).toEqual([[123400, 'Script kiddie']])
  })
})

describe('game over screen', () => {
  async function finishedGame(): Promise<VueWrapper> {
    const wrapper = mountApp()
    await wrapper.get('[data-test="play"]').trigger('click')
    wrapper.findComponent(GameScreen).vm.$emit('over', 123400, 'Hacker')
    await flushPromises()
    return wrapper
  }

  it('shows the final score with replay and home buttons', async () => {
    const wrapper = await finishedGame()
    expect(wrapper.get('[data-test="final-score"]').text()).toBe('123 400')
    expect(wrapper.find('[data-test="replay"]').exists()).toBe(true)
    expect(wrapper.find('[data-test="home"]').exists()).toBe(true)
  })

  it('replays a fresh game', async () => {
    const wrapper = await finishedGame()
    await wrapper.get('[data-test="replay"]').trigger('click')
    expect(wrapper.get('[data-test="score"]').text()).toBe('0')
    expect(wrapper.get('[data-test="ball"]').text()).toBe('Bille 1 / 3')
  })

  it('goes back home on Escape', async () => {
    const wrapper = await finishedGame()
    key('Escape')
    await flushPromises()
    expect(wrapper.find('[data-test="home-screen"]').exists()).toBe(true)
  })
})
