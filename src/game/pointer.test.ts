import { afterEach, describe, expect, it, vi } from 'vitest'
import { preferredInputMode } from './pointer'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('preferred input mode', () => {
  it('prefers touch when the main pointer is coarse', () => {
    vi.stubGlobal('matchMedia', (query: string) => ({ matches: query === '(pointer: coarse)' }))
    expect(preferredInputMode()).toBe('touch')
  })

  it('prefers the keyboard otherwise', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: false }))
    expect(preferredInputMode()).toBe('keyboard')
  })
})
