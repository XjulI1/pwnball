<script setup lang="ts">
import { useLoop, useTres } from '@tresjs/core'
import { PerspectiveCamera, PMREMGenerator, WebGLRenderer, type Texture } from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { onBeforeUnmount, watch } from 'vue'
import { applyPose, cameraPose } from './camera'
import type { TableFeed } from './feed'
import { createLights } from './lights'
import type { SceneMaterials } from './materials'

const props = defineProps<{ feed: TableFeed; materials: SceneMaterials }>()

const ENVIRONMENT_INTENSITY = 0.45
const FEED_PRIORITY = -10

const { scene, renderer, camera, sizes } = useTres()
const lights = createLights()
scene.value.add(lights)

let environment: Texture | null = null
if (renderer instanceof WebGLRenderer) {
  const generator = new PMREMGenerator(renderer)
  const room = new RoomEnvironment()
  environment = generator.fromScene(room, 0.04).texture
  scene.value.environment = environment
  scene.value.environmentIntensity = ENVIRONMENT_INTENSITY
  room.dispose()
  generator.dispose()
  const map = props.materials.playfield.map
  if (map) {
    map.anisotropy = renderer.capabilities.getMaxAnisotropy()
    map.needsUpdate = true
  }
}

watch(
  [() => camera.value, () => sizes.aspectRatio.value],
  ([active, aspect]) => {
    if (active instanceof PerspectiveCamera && aspect > 0) applyPose(active, cameraPose(aspect), aspect)
  },
  { immediate: true },
)

useLoop().onBeforeRender(() => {
  props.feed.advance(performance.now())
}, FEED_PRIORITY)

onBeforeUnmount(() => {
  scene.value.remove(lights)
  scene.value.environment = null
  environment?.dispose()
})
</script>

<template>
  <TresGroup />
</template>
