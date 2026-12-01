<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, watch } from 'vue'
import { createSilentPlayer, useSound, type SoundPlayer } from '../../audio/useSound'
import { buttonFor, commandFor, nudgeFor } from '../../game/keyboard'
import { panelPlacement } from '../../game/layout'
import { preferredInputMode } from '../../game/pointer'
import { createGameSession, type GameSessionOptions } from '../../game/session'
import { useAutoPause } from '../../game/useAutoPause'
import { useWindowSize } from '../../game/useWindowSize'
import TableScene from '../../scene/TableScene.vue'
import PauseOverlay from '../overlays/PauseOverlay.vue'
import ResumeCountdown from '../overlays/ResumeCountdown.vue'
import SidePanel from '../panel/SidePanel.vue'
import TouchLayer from '../TouchLayer.vue'

const props = withDefaults(defineProps<{ options?: GameSessionOptions; player?: SoundPlayer; best?: number }>(), {
  options: () => ({}),
  player: () => createSilentPlayer(),
  best: 0,
})
const emit = defineEmits<{ over: [score: number, rank: string]; quit: [] }>()

const session = createGameSession({ inputMode: preferredInputMode(), ...props.options })
const { status, countdown, panel } = session
const { width, height } = useWindowSize()
const placement = computed(() => panelPlacement(width.value, height.value))

const sound = useSound(session, props.player)
const soundOn = computed(() => !sound.muted.value)
const record = computed(() => Math.max(props.best, panel.value.score))

useAutoPause(() => session.pause())

function onKeyDown(event: KeyboardEvent): void {
  if (commandFor(event.code) === 'pause') {
    event.preventDefault()
    if (!event.repeat) session.togglePause()
    return
  }
  if (status.value !== 'playing') return
  const nudge = nudgeFor(event.code)
  if (nudge) {
    event.preventDefault()
    if (!event.repeat) session.controls.nudge(nudge, 'keyboard')
    return
  }
  if (event.repeat) {
    if (buttonFor(event.code)) event.preventDefault()
    return
  }
  if (session.controls.pressKey(event.code)) event.preventDefault()
}

function onKeyUp(event: KeyboardEvent): void {
  if (session.controls.releaseKey(event.code)) event.preventDefault()
}

function abandon(): void {
  session.abandon()
  emit('quit')
}

watch(status, (current) => {
  if (current === 'over') emit('over', session.finalScore.value ?? 0, panel.value.rank)
})

onMounted(() => {
  window.addEventListener('keydown', onKeyDown)
  window.addEventListener('keyup', onKeyUp)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeyDown)
  window.removeEventListener('keyup', onKeyUp)
  session.abandon()
})

defineExpose({ session })
</script>

<template>
  <div
    class="fixed inset-0 flex"
    :class="placement === 'side' ? 'flex-row' : 'flex-col'"
    data-test="game-screen"
  >
    <SidePanel
      :class="placement === 'side' ? 'order-2' : 'order-1'"
      :panel="panel"
      :placement="placement"
      :rank="panel.rank"
      :mission="panel.mission"
      :mission-steps="panel.missionSteps"
      :sound-on="soundOn"
      :record="record"
      @pause="session.pause()"
      @toggle-sound="sound.toggle()"
    />
    <section
      class="relative min-h-0 min-w-0 flex-1"
      :class="placement === 'side' ? 'order-1' : 'order-2'"
      data-test="table-area"
    >
      <TableScene :feed="session.feed" />
      <TouchLayer
        :controls="session.controls"
        :ball-ready="panel.ballReady && status === 'playing'"
        :rolling="panel.ballRolling && status === 'playing'"
      />
      <PauseOverlay
        v-if="status === 'paused'"
        @resume="session.resume()"
        @abandon="abandon"
      />
      <ResumeCountdown
        v-if="status === 'resuming' && countdown !== null"
        :value="countdown"
      />
    </section>
  </div>
</template>
