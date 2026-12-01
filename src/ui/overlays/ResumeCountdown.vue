<script setup lang="ts">
defineProps<{ value: number }>()
</script>

<template>
  <div
    class="overlay pointer-events-none bg-transparent backdrop-blur-none"
    aria-live="assertive"
    data-test="countdown"
  >
    <p class="neon-title text-8xl font-black">
      {{ value }}
    </p>
  </div>
</template>
