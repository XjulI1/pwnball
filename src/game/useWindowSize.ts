import { onBeforeUnmount, onMounted, readonly, ref, type Ref } from 'vue'

/** Width and height of the window, kept up to date. */
export function useWindowSize(): { width: Readonly<Ref<number>>; height: Readonly<Ref<number>> } {
  const width = ref(window.innerWidth)
  const height = ref(window.innerHeight)
  const update = () => {
    width.value = window.innerWidth
    height.value = window.innerHeight
  }
  onMounted(() => {
    update()
    window.addEventListener('resize', update)
  })
  onBeforeUnmount(() => window.removeEventListener('resize', update))
  return { width: readonly(width), height: readonly(height) }
}
