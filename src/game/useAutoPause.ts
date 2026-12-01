import { getCurrentScope, onScopeDispose } from 'vue'

/** Calls `pause` when the page is hidden or the window loses the focus. */
export function useAutoPause(pause: () => void): void {
  const onVisibilityChange = () => {
    if (document.visibilityState === 'hidden') pause()
  }
  document.addEventListener('visibilitychange', onVisibilityChange)
  window.addEventListener('blur', pause)
  if (getCurrentScope()) {
    onScopeDispose(() => {
      document.removeEventListener('visibilitychange', onVisibilityChange)
      window.removeEventListener('blur', pause)
    })
  }
}
