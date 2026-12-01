<script setup lang="ts">
import { formatScore } from '../../game/format'
import { formatDate, type HighScore } from '../../storage/highScores'

withDefaults(defineProps<{ scores: readonly HighScore[]; highlight?: number | null }>(), { highlight: null })
</script>

<template>
  <p
    v-if="scores.length === 0"
    class="font-mono text-sm text-muted"
    data-test="no-scores"
  >
    Aucun score pour l'instant
  </p>
  <table
    v-else
    class="w-full max-w-md border-separate border-spacing-y-0.5 text-left font-mono text-sm"
    data-test="high-scores"
  >
    <caption class="sr-only">
      Meilleurs scores
    </caption>
    <tbody>
      <tr
        v-for="(line, index) in scores"
        :key="index"
        :class="index === highlight ? 'bg-neon/15 font-bold text-neon' : 'text-ink/90'"
        :data-highlight="index === highlight"
        data-test="score-line"
      >
        <td class="w-6 pr-2 text-right tabular-nums text-muted">
          {{ index + 1 }}
        </td>
        <td class="max-w-28 truncate pr-2">
          {{ line.name }}
        </td>
        <td class="pr-3 text-right tabular-nums">
          {{ formatScore(line.score) }}
        </td>
        <td class="truncate pr-3 text-xs text-cyan">
          {{ line.rank }}
        </td>
        <td class="text-right text-xs tabular-nums text-muted">
          {{ formatDate(line.date) }}
        </td>
      </tr>
    </tbody>
  </table>
</template>
