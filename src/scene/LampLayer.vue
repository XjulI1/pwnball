<script setup lang="ts">
import { useLoop } from '@tresjs/core'
import type { TableFeed } from './feed'
import { LAMP_IDS, type LampId } from './lampIds'
import { lampLevel } from './lamps'

const props = defineProps<{ feed: TableFeed; glow: (id: LampId, level: number) => void }>()

useLoop().onBeforeRender(() => {
  const { time, lamps, current } = props.feed.latest
  for (const id of LAMP_IDS) props.glow(id, lampLevel(lamps, id, time, current))
})
</script>

<template>
  <TresGroup />
</template>
