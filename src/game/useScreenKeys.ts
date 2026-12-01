import { onBeforeUnmount, onMounted } from 'vue'

/** Actions of a screen bound to Enter or Space, and to Escape. */
export type ScreenKeys = { confirm?: () => void; escape?: () => void }

const CONFIRM_CODES = new Set(['Enter', 'NumpadEnter', 'Space'])

/** True when the event comes from a text field, where keys belong to the field. */
export function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  return target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
}

function isButton(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && (target.tagName === 'BUTTON' || target.tagName === 'A')
}

/** Binds Enter, Space and Escape to the actions of a screen while it is shown, leaving text fields and focused buttons alone. */
export function useScreenKeys(keys: ScreenKeys): void {
  const onKeydown = (event: KeyboardEvent) => {
    if (event.defaultPrevented || event.repeat || isTypingTarget(event.target)) return
    const confirming = CONFIRM_CODES.has(event.code)
    if (confirming && isButton(event.target)) return
    const action = confirming ? keys.confirm : event.code === 'Escape' ? keys.escape : undefined
    if (!action) return
    event.preventDefault()
    action()
  }
  onMounted(() => window.addEventListener('keydown', onKeydown))
  onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
}
