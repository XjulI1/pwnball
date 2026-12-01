import { readonly, ref, shallowRef, type Ref, type ShallowRef } from 'vue'
import { createGame, isBallReadyToLaunch, type GameState } from '../engine'
import type { TimedEvent } from '../loop/frameDriver'
import { createTableFeed, type TableFeed } from '../scene/feed'
import { createControls, type Controls, type InputMode } from './controls'
import { hintFor } from './hint'
import { appendMessages, createMessageFeed, type PanelMessage } from './messages'
import { missionOf, missionStepsOf, rankOf, type MissionSteps } from './mission'
import { createSeed } from './seed'

/** Playing, paused, counting down before resuming, or finished. */
export type SessionStatus = 'playing' | 'paused' | 'resuming' | 'over'

/** What the panel shows. */
export type PanelData = {
  score: number
  ballNumber: number
  hint: string
  messages: PanelMessage[]
  ballReady: boolean
  ballRolling: boolean
  rank: string
  mission: string
  missionSteps: MissionSteps
}

/** Runs `callback` after `delayMs` milliseconds; returns a function that cancels it. */
export type Schedule = (callback: () => void, delayMs: number) => () => void

/** Listener of the events of every frame, with the state after them. */
export type SessionListener = (events: readonly TimedEvent[], state: GameState) => void

export type GameSessionOptions = { seed?: number; initial?: GameState; schedule?: Schedule; inputMode?: InputMode }

/** A game being played: its feed, controls, status, panel and listeners. */
export type GameSession = {
  seed: number
  feed: TableFeed
  controls: Controls
  status: Readonly<Ref<SessionStatus>>
  countdown: Readonly<Ref<number | null>>
  finalScore: Readonly<Ref<number | null>>
  panel: Readonly<ShallowRef<PanelData>>
  pause(): void
  resume(): void
  togglePause(): void
  abandon(): void
  onEvents(listener: SessionListener): () => void
}

const COUNTDOWN_FROM = 3
const COUNTDOWN_STEP_MS = 500
const GAME_OVER_DELAY_MS = 1500

const browserSchedule: Schedule = (callback, delayMs) => {
  const handle = setTimeout(callback, delayMs)
  return () => clearTimeout(handle)
}

function samePanel(a: PanelData, b: PanelData): boolean {
  return (
    a.score === b.score &&
    a.ballNumber === b.ballNumber &&
    a.hint === b.hint &&
    a.messages === b.messages &&
    a.ballReady === b.ballReady &&
    a.ballRolling === b.ballRolling &&
    a.rank === b.rank &&
    a.mission === b.mission &&
    a.missionSteps.done === b.missionSteps.done &&
    a.missionSteps.total === b.missionSteps.total
  )
}

/** Starts a game session: a new game, its controls and its panel. */
export function createGameSession(options: GameSessionOptions = {}): GameSession {
  const seed = options.seed ?? createSeed()
  const schedule = options.schedule ?? browserSchedule
  const controls = createControls(options.inputMode)
  const status = ref<SessionStatus>('playing')
  const countdown = ref<number | null>(null)
  const finalScore = ref<number | null>(null)
  const listeners = new Set<SessionListener>()
  const timers = new Set<() => void>()
  let messages = createMessageFeed()

  const panelOf = (state: GameState): PanelData => ({
    score: state.score,
    ballNumber: state.ballNumber,
    hint: hintFor(state, controls.mode()),
    messages: messages.messages,
    ballReady: isBallReadyToLaunch(state),
    ballRolling: state.phase === 'playing' && !isBallReadyToLaunch(state) && !state.rules.tilted,
    rank: rankOf(state.rules),
    mission: missionOf(state.rules),
    missionSteps: missionStepsOf(state.rules),
  })

  const initial = options.initial ?? createGame(seed)
  const panel = shallowRef<PanelData>(panelOf(initial))

  const publish = (state: GameState) => {
    const next = panelOf(state)
    if (!samePanel(panel.value, next)) panel.value = next
  }

  const later = (delayMs: number, callback: () => void) => {
    const cancel = schedule(() => {
      timers.delete(cancel)
      callback()
    }, delayMs)
    timers.add(cancel)
  }

  const cancelTimers = () => {
    for (const cancel of timers) cancel()
    timers.clear()
  }

  const feed: TableFeed = createTableFeed({
    initial,
    readInput: () => controls.input(),
    onEvents: (events) => {
      messages = appendMessages(
        messages,
        events.map((entry) => entry.event),
      )
      const state = feed.driver.current
      for (const listener of listeners) listener(events, state)
      if (events.some((entry) => entry.event.type === 'gameOver')) {
        later(GAME_OVER_DELAY_MS, () => {
          finalScore.value = feed.driver.current.score
          status.value = 'over'
        })
      }
    },
    onFrame: (frame) => publish(frame.current),
  })

  const pause = () => {
    if (status.value === 'resuming') {
      cancelTimers()
      countdown.value = null
      status.value = 'paused'
      return
    }
    if (status.value !== 'playing') return
    feed.driver.pause()
    controls.releaseAll()
    status.value = 'paused'
  }

  const resume = () => {
    if (status.value !== 'paused') return
    status.value = 'resuming'
    countdown.value = COUNTDOWN_FROM
    for (let step = 1; step < COUNTDOWN_FROM; step += 1) {
      later(step * COUNTDOWN_STEP_MS, () => {
        countdown.value = COUNTDOWN_FROM - step
      })
    }
    later(COUNTDOWN_FROM * COUNTDOWN_STEP_MS, () => {
      countdown.value = null
      status.value = 'playing'
      feed.driver.resume()
    })
  }

  return {
    seed,
    feed,
    controls,
    status: readonly(status),
    countdown: readonly(countdown),
    finalScore: readonly(finalScore),
    panel,
    pause,
    resume,
    togglePause() {
      if (status.value === 'paused') resume()
      else pause()
    },
    abandon() {
      cancelTimers()
      feed.driver.pause()
      controls.releaseAll()
      listeners.clear()
      countdown.value = null
      status.value = 'paused'
    },
    onEvents(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
  }
}
