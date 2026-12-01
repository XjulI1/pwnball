import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../../App.vue'
import type { HighScore } from '../../storage/highScores'
import GameScreen from './GameScreen.vue'

const stubs = { TableScene: true }

function line(score: number, name = 'neo', rank = 'Hacker'): HighScore {
  return { name, score, rank, date: '2026-12-01T10:00:00.000Z' }
}

function store(scores: HighScore[], lastName?: string): void {
  window.localStorage.setItem('pwnball:high-scores', JSON.stringify(scores))
  if (lastName !== undefined) window.localStorage.setItem('pwnball:last-name', JSON.stringify(lastName))
}

let mounted: VueWrapper[] = []

function mountApp(): VueWrapper {
  const wrapper = mount(App, { global: { stubs }, attachTo: document.body })
  mounted.push(wrapper)
  return wrapper
}

async function finishGame(score: number, rank = 'Hacker'): Promise<VueWrapper> {
  const wrapper = mountApp()
  await wrapper.get('[data-test="play"]').trigger('click')
  wrapper.findComponent(GameScreen).vm.$emit('over', score, rank)
  await flushPromises()
  return wrapper
}

beforeEach(() => {
  window.localStorage.clear()
})

afterEach(() => {
  for (const wrapper of mounted) wrapper.unmount()
  mounted = []
  vi.unstubAllGlobals()
  document.body.innerHTML = ''
})

describe('home screen scores', () => {
  it('shows the stored table, best first', () => {
    store([line(9000, 'low'), line(300000, 'top', 'Root'), line(123400)])
    const rows = mountApp().findAll('[data-test="score-line"]')
    expect(rows.map((row) => row.text().slice(0, 4))).toEqual(['1top', '2neo', '3low'])
  })

  it('says when there is no score, without a clear button', () => {
    const wrapper = mountApp()
    expect(wrapper.find('[data-test="no-scores"]').exists()).toBe(true)
    expect(wrapper.find('[data-test="clear-scores"]').exists()).toBe(false)
  })

  it('clears the scores once confirmed, keeping the last pseudo', async () => {
    store([line(5000)], 'neo')
    const wrapper = mountApp()
    await wrapper.get('[data-test="clear-scores"]').trigger('click')
    await wrapper.get('[data-test="confirm"]').trigger('click')
    expect(wrapper.find('[data-test="no-scores"]').exists()).toBe(true)
    expect(window.localStorage.getItem('pwnball:high-scores')).toBe('[]')
    expect(window.localStorage.getItem('pwnball:last-name')).toBe('"neo"')
  })

  it('keeps the scores when the confirmation is cancelled, and Enter does not start a game meanwhile', async () => {
    store([line(5000)])
    const wrapper = mountApp()
    await wrapper.get('[data-test="clear-scores"]').trigger('click')
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Enter', cancelable: true }))
    await flushPromises()
    expect(wrapper.find('[data-test="home-screen"]').exists()).toBe(true)
    await wrapper.get('[data-test="cancel"]').trigger('click')
    expect(wrapper.findAll('[data-test="score-line"]')).toHaveLength(1)
  })

  it('warns when the browser blocks the storage', () => {
    vi.stubGlobal('localStorage', null)
    expect(mountApp().find('[data-test="storage-warning"]').exists()).toBe(true)
  })
})

describe('game over scores', () => {
  it('shows the score, the rank reached and the pseudo field filled with the last pseudo', async () => {
    store([line(500000, 'top')], 'neo')
    const wrapper = await finishGame(123400, 'Hacker')
    expect(wrapper.get('[data-test="final-score"]').text()).toBe('123 400')
    expect(wrapper.get('[data-test="final-rank"]').text()).toBe('Hacker')
    expect((wrapper.get('[data-test="name-input"]').element as HTMLInputElement).value).toBe('neo')
    expect(wrapper.get('[data-test="entry-title"]').text()).toBe('Tu entres dans le top 10')
  })

  it('announces a new record and highlights the saved line', async () => {
    store([line(9000, 'low')], 'neo')
    const wrapper = await finishGame(123400)
    expect(wrapper.get('[data-test="entry-title"]').text()).toBe('Nouveau record !')
    await wrapper.get('[data-test="name-form"]').trigger('submit')
    const rows = wrapper.findAll('[data-test="score-line"]')
    expect(rows[0]?.text()).toContain('neo')
    expect(rows[0]?.attributes('data-highlight')).toBe('true')
  })

  it('shows the table straight away when the score does not qualify', async () => {
    store(Array.from({ length: 10 }, (_, index) => line(900000 - index * 1000)))
    const wrapper = await finishGame(1000)
    expect(wrapper.find('[data-test="name-form"]').exists()).toBe(false)
    expect(wrapper.findAll('[data-test="score-line"]')).toHaveLength(10)
  })

  it('types a space in the pseudo without replaying, and goes home on Escape outside the field', async () => {
    const wrapper = await finishGame(5000)
    const input = wrapper.get('[data-test="name-input"]').element
    input.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', bubbles: true, cancelable: true }))
    input.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape', bubbles: true, cancelable: true }))
    await flushPromises()
    expect(wrapper.find('[data-test="game-over-screen"]').exists()).toBe(true)
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape', cancelable: true }))
    await flushPromises()
    expect(wrapper.find('[data-test="home-screen"]').exists()).toBe(true)
  })
})

describe('record in the panel', () => {
  it('shows the best stored score as the record to beat', async () => {
    store([line(200000)])
    const wrapper = mountApp()
    await wrapper.get('[data-test="play"]').trigger('click')
    expect(wrapper.get('[data-test="record"]').text()).toBe('Record 200 000')
  })
})
