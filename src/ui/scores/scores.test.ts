import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import type { HighScore } from '../../storage/highScores'
import ConfirmDialog from '../ConfirmDialog.vue'
import HighScoreTable from './HighScoreTable.vue'
import NameEntry from './NameEntry.vue'

const lines: HighScore[] = [
  { name: 'top', score: 300000, rank: 'Root', date: '2026-12-01T10:00:00' },
  { name: 'neo', score: 123400, rank: 'Hacker', date: '2026-11-30T10:00:00' },
  { name: 'low', score: 9000, rank: 'Script kiddie', date: '2026-11-29T10:00:00' },
]

afterEach(() => {
  document.body.innerHTML = ''
})

describe('HighScoreTable', () => {
  it('lists the lines in order with place, pseudo, score, rank and date', () => {
    const rows = mount(HighScoreTable, { props: { scores: lines, highlight: 1 } }).findAll('[data-test="score-line"]')
    expect(rows).toHaveLength(3)
    expect(rows[1]?.text()).toContain('neo')
    expect(rows[1]?.text()).toContain('123 400')
    expect(rows[1]?.text()).toContain('Hacker')
    expect(rows[0]?.text()).toContain('01/12/2026')
    expect(rows.map((row) => row.attributes('data-highlight'))).toEqual(['false', 'true', 'false'])
  })

  it('says when there is no score yet', () => {
    expect(mount(HighScoreTable, { props: { scores: [] } }).get('[data-test="no-scores"]').text()).toBe("Aucun score pour l'instant")
  })
})

describe('NameEntry', () => {
  it('starts with the last pseudo, limits it to 10 characters and saves it on Enter', async () => {
    const wrapper = mount(NameEntry, { props: { initialName: 'neo', newRecord: true }, attachTo: document.body })
    const input = wrapper.get('[data-test="name-input"]')
    expect((input.element as HTMLInputElement).value).toBe('neo')
    expect(input.attributes('maxlength')).toBe('10')
    expect(wrapper.get('[data-test="entry-title"]').text()).toBe('Nouveau record !')
    await input.setValue('  trinity ')
    await wrapper.get('[data-test="name-form"]').trigger('submit')
    expect(wrapper.emitted('save')).toEqual([['trinity']])
  })

  it('cannot save an empty pseudo', async () => {
    const wrapper = mount(NameEntry, { props: { initialName: '', newRecord: false } })
    expect(wrapper.get('[data-test="entry-title"]').text()).toBe('Tu entres dans le top 10')
    await wrapper.get('[data-test="name-input"]').setValue('   ')
    expect(wrapper.get('[data-test="save-score"]').attributes('disabled')).toBeDefined()
    await wrapper.get('[data-test="name-form"]').trigger('submit')
    expect(wrapper.emitted('save')).toBeUndefined()
  })
})

describe('ConfirmDialog', () => {
  it('confirms, cancels, and cancels on Escape', async () => {
    const wrapper = mount(ConfirmDialog, { props: { title: 'Effacer', message: 'Sûr ?', confirmLabel: 'Effacer' }, attachTo: document.body })
    await wrapper.get('[data-test="confirm"]').trigger('click')
    await wrapper.get('[data-test="cancel"]').trigger('click')
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape', cancelable: true }))
    expect(wrapper.emitted('confirm')).toHaveLength(1)
    expect(wrapper.emitted('cancel')).toHaveLength(2)
    expect(document.activeElement?.getAttribute('data-test')).toBe('cancel')
    wrapper.unmount()
  })
})
