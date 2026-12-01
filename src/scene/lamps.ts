import {
  INTRUSIONS,
  isBallHeld,
  missionTarget,
  type GameEvent,
  type GameState,
  type GateId,
  type MissionTarget,
  type PortId,
  type RulesState,
} from '../engine'
import type { TimedEvent } from '../loop/frameDriver'
import { DIMENSIONS } from './dimensions'
import type { LampId } from './lampIds'

/** What the lamps and moving decorations remember, in engine ticks. */
export type LampBoard = {
  flashes: Partial<Record<LampId, { at: number; duration: number }>>
  bankBlinkAt: number | null
  missionBlink: { at: number; steps: number } | null
  spinner: { at: number; turns: number; from: number } | null
  gates: Partial<Record<GateId, number>>
  ports: Partial<Record<PortId, number>>
}

const BANK_BLINK = { period: 8, times: 4 }
const TARGET_BLINK_TICKS = 15
const STEP_LEFT_LEVEL = 0.2
const PORT_TRAVEL_TICKS = 4
const SPINNER_TICKS = 30
const GATE_TICKS = 20
const GATE_OPENING = (70 * Math.PI) / 180
const BACKDOOR_PULSE = { period: 20, low: 0.4 }
const SKILL_BLINK_TICKS = 10
const PORT_IDS: readonly PortId[] = ['22', '80', '443']

/** A board with every lamp off and every decoration at rest. */
export function createLampBoard(): LampBoard {
  return { flashes: {}, bankBlinkAt: null, missionBlink: null, spinner: null, gates: {}, ports: {} }
}

function flashOf(event: GameEvent): [LampId, number] | null {
  switch (event.type) {
    case 'bumperHit':
      return [`bumper:${event.id}`, 8]
    case 'slingshotHit':
      return [`sling:${event.side}`, 6]
    case 'laneEntered':
      return [`lane:${event.lane}`, 30]
    case 'portDropped':
      return [`port:${event.id}`, 20]
    case 'patchHit':
      return [`patch:${event.id}`, 20]
    case 'serverHit':
      return [`server:${event.id}`, 20]
    case 'orbitCompleted':
      return ['orbit', 45]
    case 'spinnerSpun':
      return ['spinner', 20]
    case 'ballLaunched':
      return ['shooter', 30]
    default:
      return null
  }
}

/** The board after the events of a frame. */
export function recordEvents(board: LampBoard, events: readonly TimedEvent[]): LampBoard {
  let next = board
  for (const { tick, event } of events) {
    const flash = flashOf(event)
    if (flash) next = { ...next, flashes: { ...next.flashes, [flash[0]]: { at: tick, duration: flash[1] } } }
    if (event.type === 'portBankCompleted') next = { ...next, bankBlinkAt: tick }
    if (event.type === 'intrusionCompleted') {
      next = { ...next, missionBlink: { at: tick, steps: INTRUSIONS[event.intrusion]?.steps.length ?? 0 } }
    }
    if (event.type === 'portDropped') next = { ...next, ports: { ...next.ports, [event.id]: tick } }
    if (event.type === 'portsReset') next = { ...next, ports: Object.fromEntries(PORT_IDS.map((id) => [id, tick])) }
    if (event.type === 'spinnerSpun') next = { ...next, spinner: { at: tick, turns: event.turns, from: spinnerAngle(next, tick) } }
    if (event.type === 'shooterLaneExited') next = { ...next, gates: { ...next.gates, shooterLane: tick } }
    if (event.type === 'orbitCompleted') next = { ...next, gates: { ...next.gates, orbit: tick } }
  }
  return next
}

function blinkSince(startedAt: number | null, time: number): number | null {
  if (startedAt === null) return null
  const elapsed = time - startedAt
  if (elapsed < 0 || elapsed >= BANK_BLINK.period * 2 * BANK_BLINK.times) return null
  return Math.floor(elapsed / BANK_BLINK.period) % 2 === 0 ? 1 : 0
}

/** Lamps that show a mission target: the element itself, or the arrow and the spinner of the tunnel. */
export function targetLamps(target: MissionTarget | null): LampId[] {
  switch (target?.kind) {
    case 'bumper':
      return [`bumper:${target.id}`]
    case 'port':
      return [`port:${target.id}`]
    case 'patch':
      return [`patch:${target.id}`]
    case 'server':
      return [`server:${target.id}`]
    case 'lane':
      return [`lane:${target.id}`]
    case 'orbit':
      return ['orbit', 'spinner']
    case 'backdoor':
      return ['backdoor']
    default:
      return []
  }
}

function targetBlink(time: number): number {
  return Math.floor(time / TARGET_BLINK_TICKS) % 2 === 0 ? 1 : 0
}

function progressLevel(board: LampBoard, lamp: LampId, time: number, rules: RulesState): number {
  const segment = Number(lamp.slice('progress:'.length))
  const blink = blinkSince(board.missionBlink?.at ?? null, time)
  if (blink !== null) return segment <= (board.missionBlink?.steps ?? 0) ? blink : 0
  const steps = INTRUSIONS[rules.intrusion]?.steps.length ?? 0
  if (segment <= rules.progress) return 1
  if (segment === rules.progress + 1 && segment <= steps) return targetBlink(time)
  return segment <= steps ? STEP_LEFT_LEVEL : 0
}

function ruleLevel(lamp: LampId, rules: RulesState): number {
  if (lamp === 'lane:P' || lamp === 'lane:W' || lamp === 'lane:N') return rules.litLanes[lamp.slice(5) as 'P' | 'W' | 'N'] ? 1 : 0
  if (lamp === 'lane:rollback') return rules.rollbackLit ? 1 : 0
  if (lamp === 'patch:A' || lamp === 'patch:B') return rules.patches[lamp.slice(6) as 'A' | 'B'] ? 1 : 0
  if (lamp === 'extraBall') return rules.extraBallLit ? 1 : 0
  if (lamp === 'shield') return rules.shieldTicksLeft !== null && rules.shieldTicksLeft > 0 && !rules.tilted ? 1 : 0
  if (lamp.startsWith('multiplier:')) return rules.multiplier >= Number(lamp.slice(11)) ? 1 : 0
  return 0
}

function flashLevel(board: LampBoard, lamp: LampId, time: number): number {
  const flash = board.flashes[lamp]
  if (!flash || time < flash.at) return 0
  return Math.max(0, 1 - (time - flash.at) / flash.duration)
}

/** Light level of a lamp at a (possibly fractional) tick, from 0 to 1. */
export function lampLevel(board: LampBoard, lamp: LampId, time: number, state: GameState): number {
  if (lamp === 'backdoor' && isBallHeld(state)) {
    const wave = (1 + Math.sin((2 * Math.PI * time) / BACKDOOR_PULSE.period)) / 2
    return BACKDOOR_PULSE.low + (1 - BACKDOOR_PULSE.low) * wave
  }
  if (lamp.startsWith('port:')) {
    const blink = blinkSince(board.bankBlinkAt, time)
    if (blink !== null) return blink
  }
  if (lamp.startsWith('progress:')) return progressLevel(board, lamp, time, state.rules)
  const flash = flashLevel(board, lamp, time)
  if (state.rules.skillLane !== null && lamp === `lane:${state.rules.skillLane}`) {
    return Math.max(flash, Math.floor(time / SKILL_BLINK_TICKS) % 2 === 0 ? 1 : 0)
  }
  if (targetLamps(missionTarget(state.rules)).includes(lamp)) return Math.max(flash, targetBlink(time))
  return Math.max(flash, ruleLevel(lamp, state.rules))
}

/** Visible height of a port above the playfield (mm), sinking or rising over 4 ticks. */
export function portHeight(board: LampBoard, id: PortId, time: number, standing: boolean): number {
  const full = DIMENSIONS.targetHeight
  const changed = board.ports[id]
  const progress = changed === undefined ? 1 : Math.min(1, Math.max(0, (time - changed) / PORT_TRAVEL_TICKS))
  return standing ? full * progress : full * (1 - progress)
}

/** Angle of the spinner blade (radians), slowing down to a stop 30 ticks after it was spun. */
export function spinnerAngle(board: LampBoard, time: number): number {
  const spin = board.spinner
  if (!spin) return 0
  const progress = Math.min(1, Math.max(0, (time - spin.at) / SPINNER_TICKS))
  const eased = 1 - (1 - progress) * (1 - progress)
  return spin.from + spin.turns * 2 * Math.PI * eased
}

/** How far a gate is swung open (radians), up to 70° and back within 20 ticks of a crossing. */
export function gateOpening(board: LampBoard, gate: GateId, time: number): number {
  const crossed = board.gates[gate]
  if (crossed === undefined) return 0
  const elapsed = time - crossed
  if (elapsed <= 0 || elapsed >= GATE_TICKS) return 0
  return GATE_OPENING * Math.sin((Math.PI * elapsed) / GATE_TICKS)
}
