import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import type { SessionListener, SessionStatus } from '../game/session'
import type { TimedEvent } from '../loop/frameDriver'
import type { SoundCue } from './cues'
import { useAudioUnlock, useSound, type SoundControls, type SoundPlayer } from './useSound'

function fakePlayer() {
  return {
    unlock: vi.fn<() => void>(),
    setMuted: vi.fn<(muted: boolean) => void>(),
    play: vi.fn<(cue: SoundCue) => void>(),
    suspend: vi.fn<() => void>(),
    resume: vi.fn<() => void>(),
    stopAll: vi.fn<() => void>(),
  } satisfies SoundPlayer
}

function fakeSource() {
  const status = ref<SessionStatus>('playing')
  const listeners = new Set<SessionListener>()
  return {
    status,
    listeners,
    onEvents(listener: SessionListener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    emit(events: TimedEvent[]) {
      for (const listener of listeners) listener(events, {} as never)
    },
  }
}

function fakeStorage(initial: Record<string, string> = {}) {
  const values = new Map(Object.entries(initial))
  return {
    values,
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
    removeItem: (key: string) => values.delete(key),
  }
}

function host(setup: () => void) {
  return mount(defineComponent({ setup: () => (setup(), () => h('div')) }), { attachTo: document.body })
}

function press(key: string, extra: KeyboardEventInit = {}): void {
  window.dispatchEvent(new KeyboardEvent('keydown', { key, cancelable: true, ...extra }))
}

beforeEach(() => {
  vi.stubGlobal('localStorage', fakeStorage())
})

afterEach(() => {
  vi.unstubAllGlobals()
  document.body.innerHTML = ''
})

describe('useAudioUnlock', () => {
  it('unlocks the audio on the first gesture only', () => {
    const player = fakePlayer()
    host(() => useAudioUnlock(player))
    window.dispatchEvent(new Event('pointerdown'))
    window.dispatchEvent(new Event('keydown'))
    expect(player.unlock).toHaveBeenCalledTimes(1)
  })
})

describe('useSound', () => {
  it('plays the start jingle and the sounds of the published events', () => {
    const player = fakePlayer()
    const source = fakeSource()
    host(() => useSound(source, player))
    expect(player.play).toHaveBeenCalledWith({ sound: 'gameStart' })
    source.emit([{ tick: 3, event: { type: 'bumperHit', id: 'FW-1' } }])
    expect(player.play).toHaveBeenLastCalledWith({ sound: 'bumper' })
  })

  it('toggles the sound with M, by its character, and keeps the choice', () => {
    const storage = fakeStorage()
    vi.stubGlobal('localStorage', storage)
    const player = fakePlayer()
    let controls: SoundControls | null = null
    host(() => {
      controls = useSound(fakeSource(), player)
    })
    press('m')
    expect(controls!.muted.value).toBe(true)
    expect(player.setMuted).toHaveBeenLastCalledWith(true)
    expect(storage.values.get('pwnball:sound')).toBe('{"muted":true}')
    press('M', { repeat: true })
    press('q')
    press('m', { ctrlKey: true })
    expect(controls!.muted.value).toBe(true)
    press('M')
    expect(controls!.muted.value).toBe(false)
  })

  it('starts muted when the player chose so before', () => {
    vi.stubGlobal('localStorage', fakeStorage({ 'pwnball:sound': '{"muted":true}' }))
    const player = fakePlayer()
    let controls: SoundControls | null = null
    host(() => {
      controls = useSound(fakeSource(), player)
    })
    expect(controls!.muted.value).toBe(true)
    expect(player.setMuted).toHaveBeenCalledWith(true)
  })

  it('suspends during the pause, resumes with the game and stops when leaving', async () => {
    const player = fakePlayer()
    const source = fakeSource()
    const wrapper = host(() => useSound(source, player))
    source.status.value = 'paused'
    await nextTick()
    expect(player.suspend).toHaveBeenCalled()
    source.status.value = 'playing'
    await nextTick()
    expect(player.resume).toHaveBeenCalledTimes(2)
    wrapper.unmount()
    expect(player.stopAll).toHaveBeenCalled()
    expect(source.listeners.size).toBe(0)
    press('m')
    expect(player.setMuted).toHaveBeenCalledTimes(1)
  })
})
