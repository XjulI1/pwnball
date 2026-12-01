import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { readonly, ref } from 'vue'
import App from '../../App.vue'
import GameScreen from './GameScreen.vue'

function fakeUpdates() {
  const updateReady = ref(false)
  const applyUpdate = vi.fn(async () => {})
  return { state: { updateReady: readonly(updateReady), applyUpdate }, updateReady, applyUpdate }
}

let mounted: VueWrapper[] = []

function mountApp(updates: ReturnType<typeof fakeUpdates>): VueWrapper {
  const wrapper = mount(App, { props: { updates: updates.state }, global: { stubs: { TableScene: true } }, attachTo: document.body })
  mounted.push(wrapper)
  return wrapper
}

afterEach(() => {
  for (const wrapper of mounted) wrapper.unmount()
  mounted = []
  document.body.innerHTML = ''
})

describe('update banner', () => {
  it('stays hidden while no new version is ready', () => {
    expect(mountApp(fakeUpdates()).find('[data-test="update-banner"]').exists()).toBe(false)
  })

  it('shows on the home screen once a version is ready, and reloads on request', async () => {
    const updates = fakeUpdates()
    const wrapper = mountApp(updates)
    updates.updateReady.value = true
    await flushPromises()
    expect(wrapper.get('[data-test="update-banner"]').text()).toContain('Nouvelle version disponible')
    await wrapper.get('[data-test="reload"]').trigger('click')
    expect(updates.applyUpdate).toHaveBeenCalledOnce()
  })

  it('waits for the return home when the version gets ready during a game', async () => {
    const updates = fakeUpdates()
    const wrapper = mountApp(updates)
    await wrapper.get('[data-test="play"]').trigger('click')
    updates.updateReady.value = true
    await flushPromises()
    expect(wrapper.find('[data-test="update-banner"]').exists()).toBe(false)
    wrapper.findComponent(GameScreen).vm.$emit('quit')
    await flushPromises()
    expect(wrapper.find('[data-test="update-banner"]').exists()).toBe(true)
  })
})
