<script setup lang="ts">
import { ref } from 'vue'
import { useScreenKeys } from '../../game/useScreenKeys'
import type { HighScores } from '../../storage/useHighScores'
import ConfirmDialog from '../ConfirmDialog.vue'
import HighScoreTable from '../scores/HighScoreTable.vue'

const props = withDefaults(defineProps<{ highScores: HighScores; updateReady?: boolean }>(), { updateReady: false })
const emit = defineEmits<{ play: []; reload: [] }>()

const confirming = ref(false)

useScreenKeys({
  confirm: () => {
    if (!confirming.value) emit('play')
  },
})

function clearScores(): void {
  props.highScores.clear()
  confirming.value = false
}
</script>

<template>
  <main
    class="flex h-full flex-col items-center justify-center gap-7 overflow-y-auto px-[max(1rem,env(safe-area-inset-left))] py-[max(2rem,env(safe-area-inset-top))] text-center"
    data-test="home-screen"
  >
    <div
      v-if="updateReady"
      class="panel-card flex w-full max-w-sm items-center justify-between gap-3 px-4 py-2 text-sm"
      role="status"
      data-test="update-banner"
    >
      <span>Nouvelle version disponible</span>
      <button
        type="button"
        class="btn btn-ghost min-h-10 px-3 text-xs"
        data-test="reload"
        @click="emit('reload')"
      >
        Recharger
      </button>
    </div>
    <div class="flex flex-col items-center gap-2">
      <h1 class="neon-title text-5xl font-black sm:text-7xl">
        PWNBALL
      </h1>
      <p class="font-mono text-sm tracking-widest text-muted uppercase">
        Flipper · intrusion réseau
      </p>
    </div>
    <button
      type="button"
      class="btn btn-primary min-h-14 px-12 text-xl"
      data-test="play"
      @click="emit('play')"
    >
      Jouer
    </button>
    <section
      class="flex w-full max-w-md flex-col items-center gap-3"
      aria-labelledby="scores-title"
    >
      <h2
        id="scores-title"
        class="font-mono text-xs tracking-widest text-cyan uppercase"
      >
        Meilleurs scores
      </h2>
      <p
        v-if="!highScores.storageAvailable.value"
        class="text-sm text-amber"
        role="status"
        data-test="storage-warning"
      >
        Ton navigateur bloque l'enregistrement : les scores ne seront pas conservés après la fermeture.
      </p>
      <HighScoreTable :scores="highScores.scores.value" />
      <button
        v-if="highScores.scores.value.length > 0"
        type="button"
        class="btn btn-ghost min-h-10 text-xs"
        data-test="clear-scores"
        @click="confirming = true"
      >
        Effacer les scores
      </button>
    </section>
    <div
      class="grid max-w-xl gap-4 text-left text-sm sm:grid-cols-2"
      data-test="help"
    >
      <section class="panel-card px-4 py-3">
        <h2 class="mb-2 font-mono text-xs tracking-widest text-cyan uppercase">
          Clavier
        </h2>
        <ul class="space-y-1 text-ink/90">
          <li>Batteurs : Maj gauche et droite, ou ← et →</li>
          <li>Lanceur : maintenir Espace ou ↓</li>
          <li>Secouer : X, deux-points ou ↑ (X, point ou ↑ en QWERTY)</li>
          <li>Pause : P ou Échap · Son : M</li>
        </ul>
      </section>
      <section class="panel-card px-4 py-3">
        <h2 class="mb-2 font-mono text-xs tracking-widest text-cyan uppercase">
          Au doigt
        </h2>
        <ul class="space-y-1 text-ink/90">
          <li>Batteurs : toucher la moitié gauche ou droite de la table</li>
          <li>Lanceur : maintenir le bouton Lancer</li>
          <li>Secouer, pause et son : boutons à l'écran</li>
        </ul>
      </section>
    </div>
    <ConfirmDialog
      v-if="confirming"
      title="Effacer les scores ?"
      message="Le classement sera vidé, sans retour possible."
      confirm-label="Effacer"
      @confirm="clearScores"
      @cancel="confirming = false"
    />
  </main>
</template>
