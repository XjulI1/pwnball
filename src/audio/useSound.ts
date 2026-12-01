import { getCurrentScope, onScopeDispose, readonly, ref, watch, type Ref } from 'vue'
import type { SessionListener, SessionStatus } from '../game/session'
import { loadSoundPreference, saveSoundPreference } from '../storage/soundPreference'
import { cuesFor, newCueMemory, type SoundCue } from './cues'

/** What the game needs from a sound engine. */
export type SoundPlayer = {
  unlock(): void
  setMuted(muted: boolean): void
  play(cue: SoundCue): void
  suspend(): void
  resume(): void
  stopAll(): void
}

/** The parts of a game session the sounds listen to. */
export type SoundSource = { status: Readonly<Ref<SessionStatus>>; onEvents(listener: SessionListener): () => void }

/** Sound state shown to the player. */
export type SoundControls = { muted: Readonly<Ref<boolean>>; toggle(): void }

const GESTURES = ['pointerdown', 'keydown', 'touchend'] as const

/** A player that makes no sound, for tests and screens without audio. */
export function createSilentPlayer(): SoundPlayer {
  return { unlock() {}, setMuted() {}, play() {}, suspend() {}, resume() {}, stopAll() {} }
}

/** Unlocks the audio on the very first gesture of the player, anywhere in the application. */
export function useAudioUnlock(player: SoundPlayer): void {
  const unlock = () => {
    player.unlock()
    for (const gesture of GESTURES) window.removeEventListener(gesture, unlock, true)
  }
  for (const gesture of GESTURES) window.addEventListener(gesture, unlock, true)
  if (getCurrentScope()) {
    onScopeDispose(() => {
      for (const gesture of GESTURES) window.removeEventListener(gesture, unlock, true)
    })
  }
}

/** Plugs the sounds into a game: start jingle, events, M key, pause and the stored preference. */
export function useSound(source: SoundSource, player: SoundPlayer): SoundControls {
  const muted = ref(loadSoundPreference().muted)
  let memory = newCueMemory()
  player.setMuted(muted.value)

  const toggle = () => {
    muted.value = !muted.value
    player.setMuted(muted.value)
    saveSoundPreference({ muted: muted.value })
  }

  const onKeydown = (event: KeyboardEvent) => {
    if (event.defaultPrevented || event.repeat) return
    if (event.ctrlKey || event.metaKey || event.altKey || event.key.toLowerCase() !== 'm') return
    toggle()
  }
  window.addEventListener('keydown', onKeydown)

  const unsubscribe = source.onEvents((events) => {
    const result = cuesFor(events, memory)
    memory = result.memory
    for (const cue of result.cues) player.play(cue)
  })

  watch(source.status, (status) => {
    if (status === 'paused') player.suspend()
    if (status === 'playing') player.resume()
  })

  player.resume()
  player.play({ sound: 'gameStart' })

  if (getCurrentScope()) {
    onScopeDispose(() => {
      unsubscribe()
      window.removeEventListener('keydown', onKeydown)
      player.stopAll()
      player.resume()
    })
  }

  return { muted: readonly(muted), toggle }
}
