<script setup lang="ts">
import { Group, Mesh } from 'three'
import { onBeforeUnmount } from 'vue'
import { artLayout } from './art/layout'
import type { SceneMaterials } from './materials'
import { buildBumpers } from './parts/bumpers'
import { buildCabinet, buildPlayfield } from './parts/cabinet'
import { buildBackdoor } from './parts/mechanisms'
import { buildSlingshots } from './parts/slingshots'
import { buildInserts, buildPatches, buildServers } from './parts/targets'
import { buildRails } from './parts/walls'

const props = defineProps<{ materials: SceneMaterials }>()

const materials = props.materials
const root = new Group()
root.add(
  buildPlayfield(materials),
  buildCabinet(materials),
  buildRails(materials),
  buildBackdoor(materials),
  ...buildBumpers(materials).map((bumper) => bumper.group),
  ...buildSlingshots(materials).map((slingshot) => slingshot.group),
  ...buildPatches(materials),
  ...buildServers(materials),
  ...buildInserts(artLayout().inserts, materials).map((insert) => insert.mesh),
)

onBeforeUnmount(() => {
  root.traverse((object) => {
    if (object instanceof Mesh) object.geometry.dispose()
  })
})
</script>

<template>
  <primitive :object="root" />
</template>
