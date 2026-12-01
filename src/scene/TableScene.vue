<script setup lang="ts">
import { TresCanvas } from '@tresjs/core'
import { ACESFilmicToneMapping, PCFShadowMap } from 'three'
import { onBeforeUnmount } from 'vue'
import { createPlayfieldTexture } from './art/paint'
import { CAMERA_FAR, CAMERA_FOV, CAMERA_NEAR } from './camera'
import { TABLE_TILT } from './coordinates'
import type { TableFeed } from './feed'
import LampLayer from './LampLayer.vue'
import type { LampId } from './lampIds'
import { createMaterials, disposeMaterials, setLampGlow } from './materials'
import MovingParts from './MovingParts.vue'
import { PALETTE } from './palette'
import SceneSetup from './SceneSetup.vue'
import StaticTable from './StaticTable.vue'

defineProps<{ feed: TableFeed }>()

const playfieldTexture = createPlayfieldTexture()
const materials = createMaterials(playfieldTexture)

function glow(id: LampId, level: number): void {
  setLampGlow(materials, id, level)
}

onBeforeUnmount(() => {
  disposeMaterials(materials)
  playfieldTexture.dispose()
})
</script>

<template>
  <div class="table-scene">
    <TresCanvas
      :clear-color="PALETTE.background"
      :shadows="true"
      :shadow-map-type="PCFShadowMap"
      :tone-mapping="ACESFilmicToneMapping"
      :tone-mapping-exposure="1"
      :antialias="true"
      :dpr="[1, 2]"
    >
      <TresPerspectiveCamera
        :fov="CAMERA_FOV"
        :near="CAMERA_NEAR"
        :far="CAMERA_FAR"
        :position="[0, 1, 1]"
      />
      <SceneSetup
        :feed="feed"
        :materials="materials"
      />
      <TresGroup :rotation-x="TABLE_TILT">
        <StaticTable :materials="materials" />
        <MovingParts
          :feed="feed"
          :materials="materials"
        />
      </TresGroup>
      <LampLayer
        :feed="feed"
        :glow="glow"
      />
    </TresCanvas>
  </div>
</template>

<style scoped>
.table-scene {
  position: absolute;
  inset: 0;
}
</style>
