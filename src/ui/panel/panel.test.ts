import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import type { PanelMessage } from '../../game/messages'
import type { PanelData } from '../../game/session'
import MessageFeed from './MessageFeed.vue'
import SidePanel from './SidePanel.vue'

const messages: PanelMessage[] = [
  { id: 4, text: 'Scan de ports terminé', points: 25000 },
  { id: 3, text: 'Port 443 fermé', points: 5000 },
  { id: 2, text: 'Bille 2 prête', points: 0 },
  { id: 1, text: 'Tunnel traversé', points: 10000 },
]

const panel: PanelData = {
  score: 1234500,
  ballNumber: 2,
  hint: 'Maintiens Espace pour lancer',
  messages,
  ballReady: true,
  ballRolling: false,
  rank: 'Script kiddie',
  mission: 'Reconnaissance · 0 / 5 · Couloir W',
  missionSteps: { done: 0, total: 5 },
}

describe('SidePanel', () => {
  it('shows the score, the ball, the hint, the messages and the pause button beside the table', async () => {
    const wrapper = mount(SidePanel, { props: { panel, placement: 'side' } })
    expect(wrapper.get('[data-test="side-panel"]').attributes('data-placement')).toBe('side')
    expect(wrapper.get('[data-test="score"]').text()).toBe('1 234 500')
    expect(wrapper.get('[data-test="ball"]').text()).toBe('Bille 2 / 3')
    expect(wrapper.get('[data-test="hint"]').text()).toBe('Maintiens Espace pour lancer')
    expect(wrapper.findAll('[data-test="message"]')).toHaveLength(4)
    await wrapper.get('[data-test="pause"]').trigger('click')
    expect(wrapper.emitted('pause')).toHaveLength(1)
  })

  it('hides the reserved slots until they get something to show', () => {
    const empty = mount(SidePanel, { props: { panel, placement: 'side' } })
    for (const slot of ['rank', 'mission', 'record', 'sound']) expect(empty.find(`[data-test="${slot}"]`).exists()).toBe(false)
    const filled = mount(SidePanel, {
      props: { panel, placement: 'side', rank: 'Hacker', mission: 'Tunnel : 1 / 2', record: 500000, soundOn: true },
    })
    expect(filled.get('[data-test="rank"]').text()).toBe('Hacker')
    expect(filled.get('[data-test="mission"]').text()).toBe('Tunnel : 1 / 2')
    expect(filled.get('[data-test="record"]').text()).toContain('500 000')
    expect(filled.find('[data-test="sound"]').exists()).toBe(true)
  })

  it('shows one segment per step of the intrusion under the mission: done, in progress, then left', () => {
    const wrapper = mount(SidePanel, {
      props: { panel, placement: 'side', mission: 'Tunnel · 2 / 7 · Couloir N', missionSteps: { done: 2, total: 7 } },
    })
    const bar = wrapper.get('[data-test="mission-progress"]')
    expect(bar.attributes('role')).toBe('progressbar')
    expect([bar.attributes('aria-valuenow'), bar.attributes('aria-valuemax')]).toEqual(['2', '7'])
    expect(bar.attributes('aria-valuetext')).toBe('2 étapes sur 7')
    const states = bar.findAll('[data-test="mission-step"]').map((step) => step.attributes('data-state'))
    expect(states).toEqual(['done', 'done', 'current', 'left', 'left', 'left', 'left'])
    const none = mount(SidePanel, { props: { panel, placement: 'side' } })
    expect(none.find('[data-test="mission-progress"]').exists()).toBe(false)
  })

  it('keeps the band above the table at one line each for the score, the hint and the latest message', () => {
    const start = mount(SidePanel, { props: { panel: { ...panel, messages: [], hint: '' }, placement: 'top', record: 420000 } })
    const slot = start.get('[data-test="latest-message"]')
    expect(slot.classes()).toEqual(expect.arrayContaining(['h-5', 'overflow-hidden']))
    expect(slot.findAll('[data-test="message"]')).toHaveLength(0)
    const row = start.get('[data-test="score-row"]')
    expect(row.classes()).toEqual(expect.arrayContaining(['whitespace-nowrap', 'overflow-hidden']))
    for (const fixed of ['score', 'ball']) expect(start.get(`[data-test="${fixed}"]`).classes()).toContain('shrink-0')
    expect(start.get('[data-test="record"]').classes()).toEqual(expect.arrayContaining(['min-w-0', 'truncate']))
  })

  it('keeps the record in the band above the table', () => {
    const wrapper = mount(SidePanel, { props: { panel, placement: 'top', record: 420000 } })
    expect(wrapper.get('[data-test="record"]').text()).toBe('Record 420\u00a0000')
  })

  it('becomes a compact band above the table with the latest message only', () => {
    const wrapper = mount(SidePanel, { props: { panel, placement: 'top' } })
    expect(wrapper.get('[data-test="side-panel"]').attributes('data-placement')).toBe('top')
    expect(wrapper.findAll('[data-test="message"]').map((item) => item.text())).toEqual(['Scan de ports terminé+25 000'])
    expect(wrapper.find('[data-test="pause"]').exists()).toBe(true)
  })
})

describe('MessageFeed', () => {
  it('lists the messages newest first with their points', () => {
    const wrapper = mount(MessageFeed, { props: { messages } })
    const items = wrapper.findAll('[data-test="message"]')
    expect(items.map((item) => item.text())).toEqual([
      'Scan de ports terminé+25 000',
      'Port 443 fermé+5 000',
      'Bille 2 prête',
      'Tunnel traversé+10 000',
    ])
  })
})
