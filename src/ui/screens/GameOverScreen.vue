<script setup lang="ts">
import { ref } from 'vue'
import { formatScore } from '../../game/format'
import { useScreenKeys } from '../../game/useScreenKeys'
import { qualifies } from '../../storage/highScores'
import type { HighScores } from '../../storage/useHighScores'
import HighScoreTable from '../scores/HighScoreTable.vue'
import NameEntry from '../scores/NameEntry.vue'

const props = defineProps<{ score: number; rank: string; highScores: HighScores }>()
const emit = defineEmits<{ replay: []; home: [] }>()

const enters = qualifies(props.highScores.scores.value, props.score)
const newRecord = props.score > props.highScores.best.value
const saved = ref(false)
const place = ref<number | null>(null)

function save(name: string): void {
  place.value = props.highScores.save({ name, score: props.score, rank: props.rank, date: new Date().toISOString() })
  saved.value = true
}

useScreenKeys({ confirm: () => emit('replay'), escape: () => emit('home') })
</script>

<template>
  <main
    class="flex h-full flex-col items-center justify-center gap-5 overflow-y-auto px-[max(1rem,env(safe-area-inset-left))] py-[max(2rem,env(safe-area-inset-top))] text-center"
    data-test="game-over-screen"
  >
    <h1 class="neon-title text-4xl font-black">
      Fin de la partie
    </h1>
    <div class="flex flex-col items-center gap-1">
      <p
        class="lcd text-5xl font-bold"
        data-test="final-score"
      >
        {{ formatScore(score) }}
      </p>
      <p
        class="font-mono text-sm text-cyan"
        data-test="final-rank"
      >
        {{ rank }}
      </p>
    </div>
    <NameEntry
      v-if="enters && !saved"
      :initial-name="highScores.lastName.value"
      :new-record="newRecord"
      @save="save"
    />
    <HighScoreTable
      v-else
      :scores="highScores.scores.value"
      :highlight="place"
    />
    <div class="flex w-full max-w-xs flex-col gap-3">
      <button
        type="button"
        class="btn btn-primary min-h-12"
        data-test="replay"
        @click="emit('replay')"
      >
        Rejouer
      </button>
      <button
        type="button"
        class="btn btn-ghost min-h-12"
        data-test="home"
        @click="emit('home')"
      >
        Accueil
      </button>
    </div>
  </main>
</template>
