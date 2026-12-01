<script setup lang="ts">
import { formatPoints } from '../../game/format'
import type { PanelMessage } from '../../game/messages'

defineProps<{ messages: readonly PanelMessage[] }>()
</script>

<template>
  <TransitionGroup
    name="feed"
    tag="ul"
    class="flex flex-col gap-1.5 font-mono text-sm"
    data-test="message-feed"
  >
    <li
      v-for="(message, index) in messages"
      :key="message.id"
      class="flex items-baseline justify-between gap-3"
      :class="index === 0 ? 'text-ink' : 'text-muted'"
      data-test="message"
    >
      <span class="min-w-0 truncate">{{ message.text }}</span>
      <span
        v-if="message.points > 0"
        class="shrink-0 text-amber tabular-nums"
      >{{ formatPoints(message.points) }}</span>
    </li>
  </TransitionGroup>
</template>

<style scoped>
.feed-enter-active {
  transition:
    opacity 200ms,
    transform 200ms;
}

.feed-enter-from {
  opacity: 0;
  transform: translateY(-6px);
}

.feed-leave-active {
  display: none;
}
</style>
