import { sequenceFor } from './catalog'
import type { SoundCue } from './cues'
import { scheduleBursts, scheduleSequence, type ScheduledBurst, type ScheduledTone } from './schedule'

/** Creates the audio context, or null when the browser has no Web Audio. */
export type AudioContextFactory = () => AudioContext | null

const START_DELAY_S = 0.005
const ATTACK_S = 0.004
const SILENT = 0.0001
const NOISE_SECONDS = 1

const browserContext: AudioContextFactory = () => (typeof AudioContext === 'undefined' ? null : new AudioContext())

/** Synthesizes the sounds of the game with the Web Audio API, without any audio file. */
export class SoundEngine {
  private context: AudioContext | null = null
  private master: GainNode | null = null
  private noise: AudioBuffer | null = null
  private muted = false
  private readonly playing = new Set<AudioScheduledSourceNode>()

  constructor(private readonly createContext: AudioContextFactory = browserContext) {}

  /** Creates the audio context on the first call, then resumes it if suspended; call it from a user gesture. */
  unlock(): void {
    if (!this.context) {
      this.context = this.createContext()
      if (!this.context) return
      this.master = this.context.createGain()
      this.master.connect(this.context.destination)
      this.noise = this.createNoise(this.context)
      this.applyMute()
    }
    if (this.context.state === 'suspended') void this.context.resume()
  }

  /** Mutes or unmutes every sound. */
  setMuted(muted: boolean): void {
    this.muted = muted
    this.applyMute()
  }

  /** Plays a sound; does nothing before the first unlock or while muted. */
  play(cue: SoundCue): void {
    if (!this.context || !this.master || this.muted) return
    const sequence = sequenceFor(cue.sound, cue.step)
    const start = this.context.currentTime + START_DELAY_S
    const volume = cue.volume ?? 1
    for (const tone of scheduleSequence(sequence, start)) this.playTone(tone, volume)
    for (const burst of scheduleBursts(sequence, start)) this.playBurst(burst, volume)
  }

  /** Suspends every sound, during a pause. */
  suspend(): void {
    if (this.context?.state === 'running') void this.context.suspend()
  }

  /** Resumes the sounds after a pause. */
  resume(): void {
    if (this.context?.state === 'suspended') void this.context.resume()
  }

  /** Stops every sound still playing, when leaving the game. */
  stopAll(): void {
    for (const source of this.playing) source.stop()
    this.playing.clear()
  }

  private applyMute(): void {
    if (this.master) this.master.gain.value = this.muted ? 0 : 1
  }

  private createNoise(context: AudioContext): AudioBuffer {
    const buffer = context.createBuffer(1, Math.floor(context.sampleRate * NOISE_SECONDS), context.sampleRate)
    const samples = buffer.getChannelData(0)
    for (let index = 0; index < samples.length; index += 1) samples[index] = Math.random() * 2 - 1
    return buffer
  }

  private envelope(gain: GainNode, start: number, duration: number, volume: number): void {
    gain.gain.setValueAtTime(SILENT, start)
    gain.gain.linearRampToValueAtTime(Math.max(SILENT, volume), start + ATTACK_S)
    gain.gain.exponentialRampToValueAtTime(SILENT, start + duration)
  }

  private track(source: AudioScheduledSourceNode, start: number, stop: number): void {
    this.playing.add(source)
    source.onended = () => this.playing.delete(source)
    source.start(start)
    source.stop(stop)
  }

  private playTone(tone: ScheduledTone, volume: number): void {
    if (!this.context || !this.master) return
    const oscillator = this.context.createOscillator()
    const gain = this.context.createGain()
    oscillator.type = tone.wave
    oscillator.frequency.setValueAtTime(tone.frequency, tone.start)
    if (tone.slideTo) oscillator.frequency.exponentialRampToValueAtTime(tone.slideTo, tone.start + tone.duration)
    oscillator.detune.value = tone.detune
    this.envelope(gain, tone.start, tone.duration, tone.volume * volume)
    oscillator.connect(gain)
    gain.connect(this.master)
    this.track(oscillator, tone.start, tone.start + tone.duration + ATTACK_S)
  }

  private playBurst(burst: ScheduledBurst, volume: number): void {
    if (!this.context || !this.master || !this.noise) return
    const source = this.context.createBufferSource()
    const filter = this.context.createBiquadFilter()
    const gain = this.context.createGain()
    source.buffer = this.noise
    filter.type = burst.filter
    filter.frequency.value = burst.frequency
    this.envelope(gain, burst.start, burst.duration, burst.volume * volume)
    source.connect(filter)
    filter.connect(gain)
    gain.connect(this.master)
    this.track(source, burst.start, burst.start + burst.duration + ATTACK_S)
  }
}
