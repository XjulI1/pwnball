<script setup lang="ts">
import { ref } from 'vue'
import type { FlipperSide } from '../engine'
import type { Controls } from '../game/controls'

const props = withDefaults(defineProps<{ controls: Controls; ballReady: boolean; rolling?: boolean }>(), { rolling: false })

const launching = ref(false)

function capture(event: PointerEvent): void {
  const target = event.currentTarget
  if (!(target instanceof Element) || typeof target.setPointerCapture !== 'function') return
  try {
    target.setPointerCapture(event.pointerId)
  } catch {
    return
  }
}

function sideOf(event: PointerEvent): FlipperSide {
  const target = event.currentTarget
  if (!(target instanceof Element)) return 'left'
  const box = target.getBoundingClientRect()
  return event.clientX - box.left < box.width / 2 ? 'left' : 'right'
}

function onDown(event: PointerEvent): void {
  capture(event)
  props.controls.touchDown(event.pointerId, sideOf(event))
}

function onUp(event: PointerEvent): void {
  props.controls.touchUp(event.pointerId)
}

function onCancel(event: PointerEvent): void {
  props.controls.touchCancel(event.pointerId)
}

function onLaunchDown(event: PointerEvent): void {
  capture(event)
  launching.value = true
  props.controls.holdLaunchButton(true)
}

function onNudge(event: PointerEvent): void {
  capture(event)
  props.controls.nudge('up', 'touch')
}

function onLaunchUp(): void {
  if (!launching.value) return
  launching.value = false
  props.controls.holdLaunchButton(false)
}
</script>

<template>
  <div
    class="touch-layer absolute inset-0 select-none"
    data-test="touch-layer"
    @pointerdown="onDown"
    @pointerup="onUp"
    @pointercancel="onCancel"
    @lostpointercapture="onUp"
    @contextmenu.prevent
  >
    <button
      v-if="rolling"
      type="button"
      class="btn btn-ghost absolute bottom-[max(1rem,env(safe-area-inset-bottom))] left-[max(1rem,env(safe-area-inset-left))] min-h-12 bg-void/70 px-4"
      data-test="nudge"
      @pointerdown.stop="onNudge"
      @pointerup.stop
      @contextmenu.prevent
    >
      Secouer
    </button>
    <button
      v-if="ballReady || launching"
      type="button"
      class="launch btn btn-primary absolute right-[max(1rem,env(safe-area-inset-right))] bottom-[max(1rem,env(safe-area-inset-bottom))] min-h-14 px-6"
      :class="{ 'is-pulled': launching }"
      data-test="launch"
      @pointerdown.stop="onLaunchDown"
      @pointerup.stop="onLaunchUp"
      @pointercancel.stop="onLaunchUp"
      @lostpointercapture.stop="onLaunchUp"
      @contextmenu.prevent
    >
      Lancer
    </button>
  </div>
</template>

<style scoped>
.touch-layer {
  touch-action: none;
  -webkit-touch-callout: none;
  -webkit-user-select: none;
}

.launch {
  touch-action: none;
}

.launch.is-pulled {
  background: var(--color-cyan);
  transform: translateY(3px);
}
</style>
