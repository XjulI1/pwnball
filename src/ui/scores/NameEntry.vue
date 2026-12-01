<script setup lang="ts">
import { computed, onMounted, ref, useTemplateRef } from 'vue'
import { MAX_NAME_LENGTH, normalizeName } from '../../storage/highScores'

const props = defineProps<{ initialName: string; newRecord: boolean }>()
const emit = defineEmits<{ save: [name: string] }>()

const name = ref(props.initialName)
const input = useTemplateRef<HTMLInputElement>('input')
const canSave = computed(() => normalizeName(name.value) !== '')

function save(): void {
  if (canSave.value) emit('save', normalizeName(name.value))
}

onMounted(() => input.value?.focus())
</script>

<template>
  <form
    class="flex w-full max-w-xs flex-col items-center gap-2"
    data-test="name-form"
    @submit.prevent="save"
  >
    <p
      class="font-mono font-bold text-amber"
      data-test="entry-title"
    >
      {{ newRecord ? 'Nouveau record !' : 'Tu entres dans le top 10' }}
    </p>
    <label
      class="text-sm text-muted"
      for="player-name"
    >Ton pseudo</label>
    <div class="flex w-full gap-2">
      <input
        id="player-name"
        ref="input"
        v-model="name"
        class="min-w-0 flex-1 rounded-lg border border-neon/50 bg-panel-raised px-3 py-2 text-center font-mono text-lg text-ink outline-none focus:border-neon"
        :maxlength="MAX_NAME_LENGTH"
        autocomplete="nickname"
        enterkeyhint="done"
        data-test="name-input"
      >
      <button
        type="submit"
        class="btn btn-primary disabled:opacity-40"
        :disabled="!canSave"
        data-test="save-score"
      >
        Enregistrer
      </button>
    </div>
  </form>
</template>
