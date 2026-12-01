<script setup lang="ts">
import { computed } from 'vue'
import { BALLS_PER_GAME } from '../../engine'
import { formatScore } from '../../game/format'
import type { PanelPlacement } from '../../game/layout'
import type { PanelData } from '../../game/session'
import MessageFeed from './MessageFeed.vue'

const props = withDefaults(
  defineProps<{
    panel: PanelData
    placement: PanelPlacement
    rank?: string | null
    mission?: string | null
    record?: number | null
    soundOn?: boolean | null
  }>(),
  { rank: null, mission: null, record: null, soundOn: null },
)

const emit = defineEmits<{ pause: []; toggleSound: [] }>()

const ball = computed(() => `Bille ${props.panel.ballNumber} / ${BALLS_PER_GAME}`)
const latest = computed(() => props.panel.messages.slice(0, 1))
</script>

<template>
  <aside
    v-if="placement === 'side'"
    class="flex w-72 shrink-0 flex-col gap-4 border-l border-line bg-panel px-5 py-[max(1.25rem,env(safe-area-inset-top))] pr-[max(1.25rem,env(safe-area-inset-right))]"
    data-test="side-panel"
    data-placement="side"
  >
    <p class="neon-title text-2xl font-black">
      PWNBALL
    </p>
    <div class="panel-card flex flex-col gap-1 px-4 py-3">
      <p
        class="lcd text-3xl font-bold"
        data-test="score"
      >
        {{ formatScore(panel.score) }}
      </p>
      <p
        class="font-mono text-sm text-muted"
        data-test="ball"
      >
        {{ ball }}
      </p>
      <p
        v-if="record !== null"
        class="font-mono text-xs text-muted"
        data-test="record"
      >
        Record {{ formatScore(record) }}
      </p>
    </div>
    <p
      v-if="rank !== null"
      class="font-mono text-sm text-cyan"
      data-test="rank"
    >
      {{ rank }}
    </p>
    <p
      v-if="mission !== null"
      class="font-mono text-sm text-ink"
      data-test="mission"
    >
      {{ mission }}
    </p>
    <p
      class="min-h-5 font-mono text-sm text-cyan"
      data-test="hint"
    >
      {{ panel.hint }}
    </p>
    <MessageFeed
      class="min-h-0 flex-1"
      :messages="panel.messages"
    />
    <div class="flex gap-2">
      <button
        type="button"
        class="btn btn-ghost flex-1"
        data-test="pause"
        @click="emit('pause')"
      >
        Pause
      </button>
      <button
        v-if="soundOn !== null"
        type="button"
        class="btn btn-ghost"
        data-test="sound"
        :aria-pressed="soundOn"
        @click="emit('toggleSound')"
      >
        {{ soundOn ? 'Son' : 'Muet' }}
      </button>
    </div>
  </aside>
  <header
    v-else
    class="flex shrink-0 items-center gap-3 border-b border-line bg-panel px-[max(1rem,env(safe-area-inset-left))] pt-[max(0.5rem,env(safe-area-inset-top))] pb-2"
    data-test="side-panel"
    data-placement="top"
  >
    <div class="min-w-0 flex-1">
      <p class="flex items-baseline gap-3">
        <span
          class="lcd text-2xl font-bold"
          data-test="score"
        >{{ formatScore(panel.score) }}</span>
        <span
          class="font-mono text-xs text-muted"
          data-test="ball"
        >{{ ball }}</span>
        <span
          v-if="record !== null"
          class="truncate font-mono text-xs text-muted"
          data-test="record"
        >Record {{ formatScore(record) }}</span>
      </p>
      <p
        class="min-h-4 truncate font-mono text-xs text-cyan"
        data-test="hint"
      >
        {{ panel.hint }}
      </p>
      <MessageFeed :messages="latest" />
    </div>
    <button
      v-if="soundOn !== null"
      type="button"
      class="btn btn-ghost px-3"
      data-test="sound"
      :aria-pressed="soundOn"
      @click="emit('toggleSound')"
    >
      {{ soundOn ? 'Son' : 'Muet' }}
    </button>
    <button
      type="button"
      class="btn btn-ghost px-3"
      data-test="pause"
      aria-label="Pause"
      @click="emit('pause')"
    >
      II
    </button>
  </header>
</template>
