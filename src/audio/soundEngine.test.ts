import { describe, expect, it, vi } from 'vitest'
import { SoundEngine } from './soundEngine'

function param() {
  return { value: 0, setValueAtTime: vi.fn(), linearRampToValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() }
}

function source() {
  return { connect: vi.fn(), start: vi.fn(), stop: vi.fn(), onended: null as null | (() => void) }
}

function fakeContext() {
  const context = {
    currentTime: 0,
    sampleRate: 8000,
    state: 'suspended' as AudioContextState,
    destination: {},
    oscillators: [] as ReturnType<typeof source>[],
    noises: [] as ReturnType<typeof source>[],
    gains: [] as { gain: ReturnType<typeof param> }[],
    resume: vi.fn(async () => {
      context.state = 'running'
    }),
    suspend: vi.fn(async () => {
      context.state = 'suspended'
    }),
    createOscillator() {
      const oscillator = { ...source(), type: '', frequency: param(), detune: param() }
      context.oscillators.push(oscillator)
      return oscillator
    },
    createBufferSource() {
      const noise = { ...source(), buffer: null as unknown }
      context.noises.push(noise)
      return noise
    },
    createBuffer(_channels: number, length: number) {
      const data = new Float32Array(length)
      return { getChannelData: () => data }
    },
    createGain() {
      const gain = { gain: param(), connect: vi.fn() }
      context.gains.push(gain)
      return gain
    },
    createBiquadFilter() {
      return { type: '', frequency: param(), connect: vi.fn() }
    },
  }
  return context
}

function engineWith() {
  const context = fakeContext()
  const engine = new SoundEngine(() => context as unknown as AudioContext)
  return { engine, context }
}

describe('SoundEngine', () => {
  it('plays nothing before the first unlock', () => {
    const { engine, context } = engineWith()
    engine.play({ sound: 'bumper' })
    expect(context.oscillators).toHaveLength(0)
  })

  it('creates the context once, on the first unlock, and resumes it', () => {
    const factory = vi.fn(() => fakeContext() as unknown as AudioContext)
    const engine = new SoundEngine(factory)
    engine.unlock()
    engine.unlock()
    expect(factory).toHaveBeenCalledTimes(1)
    expect((factory.mock.results[0]?.value as ReturnType<typeof fakeContext>).resume).toHaveBeenCalled()
  })

  it('stays silent without Web Audio', () => {
    const engine = new SoundEngine(() => null)
    expect(() => {
      engine.unlock()
      engine.play({ sound: 'gameStart' })
      engine.suspend()
      engine.resume()
      engine.stopAll()
    }).not.toThrow()
  })

  it('plays the oscillators and the noise bursts of a sound', () => {
    const { engine, context } = engineWith()
    engine.unlock()
    engine.play({ sound: 'bumper' })
    expect(context.oscillators).toHaveLength(1)
    expect(context.noises).toHaveLength(1)
    expect(context.noises[0]?.start).toHaveBeenCalled()
  })

  it('scales a sound by the volume of its cue', () => {
    const { engine, context } = engineWith()
    engine.unlock()
    engine.play({ sound: 'hit', volume: 0.5 })
    const ramp = context.gains[context.gains.length - 1]?.gain.linearRampToValueAtTime
    expect(ramp?.mock.calls[0]?.[0]).toBeCloseTo(0.2, 6)
  })

  it('mutes with the master gain and skips sounds while muted', () => {
    const { engine, context } = engineWith()
    engine.unlock()
    engine.setMuted(true)
    expect(context.gains[0]?.gain.value).toBe(0)
    engine.play({ sound: 'tilt' })
    expect(context.oscillators).toHaveLength(0)
    engine.setMuted(false)
    expect(context.gains[0]?.gain.value).toBe(1)
  })

  it('suspends, resumes and stops what is still playing', async () => {
    const { engine, context } = engineWith()
    engine.unlock()
    await Promise.resolve()
    engine.suspend()
    expect(context.suspend).toHaveBeenCalled()
    await Promise.resolve()
    engine.resume()
    expect(context.resume).toHaveBeenCalledTimes(2)
    engine.play({ sound: 'gameOver' })
    engine.stopAll()
    expect(context.oscillators.every((oscillator) => oscillator.stop.mock.calls.length >= 2)).toBe(true)
  })
})
