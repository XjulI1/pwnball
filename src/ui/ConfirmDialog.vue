<script setup lang="ts">
import { onBeforeUnmount, onMounted, useTemplateRef } from 'vue'

withDefaults(defineProps<{ title: string; message: string; confirmLabel: string; cancelLabel?: string }>(), {
  cancelLabel: 'Annuler',
})
const emit = defineEmits<{ confirm: []; cancel: [] }>()

const cancelButton = useTemplateRef<HTMLButtonElement>('cancelButton')

function onKeydown(event: KeyboardEvent): void {
  if (event.code !== 'Escape') return
  event.preventDefault()
  event.stopPropagation()
  emit('cancel')
}

onMounted(() => {
  cancelButton.value?.focus()
  window.addEventListener('keydown', onKeydown, true)
})
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown, true))
</script>

<template>
  <div
    class="fixed inset-0 z-20 flex items-center justify-center bg-void/80 p-4"
    role="dialog"
    aria-modal="true"
    aria-labelledby="confirm-title"
    data-test="confirm-dialog"
  >
    <div class="panel-card w-full max-w-xs p-5 text-center">
      <h2
        id="confirm-title"
        class="mb-2 font-mono text-lg font-bold text-ink"
      >
        {{ title }}
      </h2>
      <p class="mb-5 text-sm text-muted">
        {{ message }}
      </p>
      <div class="flex justify-center gap-3">
        <button
          ref="cancelButton"
          type="button"
          class="btn btn-ghost"
          data-test="cancel"
          @click="emit('cancel')"
        >
          {{ cancelLabel }}
        </button>
        <button
          type="button"
          class="btn border-magenta text-magenta"
          data-test="confirm"
          @click="emit('confirm')"
        >
          {{ confirmLabel }}
        </button>
      </div>
    </div>
  </div>
</template>
