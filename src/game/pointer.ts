import type { InputMode } from './controls'

/** Touch on a device whose main pointer is a finger, keyboard otherwise. */
export function preferredInputMode(): InputMode {
  return typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches ? 'touch' : 'keyboard'
}
