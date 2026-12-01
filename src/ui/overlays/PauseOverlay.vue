<script setup lang="ts">
import { useScreenKeys } from '../../game/useScreenKeys'

const emit = defineEmits<{ resume: []; abandon: [] }>()

useScreenKeys({ confirm: () => emit('resume') })
</script>

<template>
  <div
    class="overlay"
    role="dialog"
    aria-modal="true"
    aria-labelledby="pause-title"
    data-test="pause-overlay"
  >
    <div class="panel-card flex w-full max-w-xs flex-col items-center gap-5 px-6 py-7 text-center">
      <h2
        id="pause-title"
        class="neon-title text-3xl font-black"
      >
        Pause
      </h2>
      <button
        type="button"
        class="btn btn-primary w-full"
        data-test="resume"
        @click="emit('resume')"
      >
        Reprendre
      </button>
      <button
        type="button"
        class="btn btn-ghost w-full"
        data-test="abandon"
        @click="emit('abandon')"
      >
        Abandonner
      </button>
      <p class="font-mono text-xs text-muted">
        P, Échap ou Entrée pour reprendre
      </p>
    </div>
  </div>
</template>
