import type { GameEvent } from '../engine'
import { formatScore } from './format'

/** A line of the panel feed and the points its event earned. */
export type PanelMessage = { id: number; text: string; points: number }

/** The latest messages, newest first, and the next identifier to give. */
export type MessageFeed = { nextId: number; messages: PanelMessage[] }

const VISIBLE_MESSAGES = 4

/** Short message for a notable event, or `null` for frequent or minor ones. */
export function messageFor(event: GameEvent): string | null {
  switch (event.type) {
    case 'portDropped':
      return `Port ${event.id} fermé`
    case 'portBankCompleted':
      return 'Scan de ports terminé'
    case 'patchHit':
      return `Patch ${event.id} appliqué`
    case 'serverHit':
      return `Serveur ${event.id} piraté`
    case 'laneEntered':
      return event.lane === 'P' || event.lane === 'W' || event.lane === 'N' ? `Couloir ${event.lane}` : null
    case 'spinnerSpun':
      return `Proxy : ${event.turns} ${event.turns > 1 ? 'tours' : 'tour'}`
    case 'orbitCompleted':
      return 'Tunnel traversé'
    case 'saucerCaptured':
      return 'Backdoor ouverte'
    case 'ballLost':
      return 'Bille perdue'
    case 'ballReady':
      return `Bille ${event.ballNumber} prête`
    case 'gameOver':
      return 'Fin de la partie'
    case 'missionStep':
      return `Étape ${event.step} / ${event.steps}`
    case 'intrusionCompleted':
      return `Intrusion réussie : ${event.name}`
    case 'rankReached':
      return `Rang : ${event.name}`
    case 'networkStarted':
      return `Nouveau réseau : ${event.network}`
    case 'multiplierRaised':
      return `Multiplicateur ×${event.multiplier}`
    case 'bonusCounted':
      return `Bonus ${formatScore(event.bonus)} × ${event.multiplier}`
    case 'skillShotOffered':
      return `Tir d'adresse : couloir ${event.lane}`
    case 'skillShotMade':
      return "Tir d'adresse"
    case 'ballSaved':
      return 'Bouclier : bille rendue'
    case 'rollbackFired':
      return 'Rollback'
    case 'rollbackLit':
      return 'Rollback prêt'
    case 'extraBallLit':
      return 'Bille supplémentaire allumée'
    case 'extraBallWon':
      return 'Bille supplémentaire'
    case 'shootAgain':
      return 'Rejoue la bille'
    case 'tiltWarning':
      return `Avertissement ${event.warnings} / 2`
    case 'tilt':
      return 'TILT'
    default:
      return null
  }
}

/** An empty feed. */
export function createMessageFeed(): MessageFeed {
  return { nextId: 1, messages: [] }
}

/** The feed after a run of events, each message carrying the points awarded right after its event. */
export function appendMessages(feed: MessageFeed, events: readonly GameEvent[]): MessageFeed {
  let nextId = feed.nextId
  const added: PanelMessage[] = []
  let previousMessage: PanelMessage | null = null
  for (const event of events) {
    if (event.type === 'pointsAwarded') {
      if (previousMessage) previousMessage.points += event.points
      continue
    }
    const text = messageFor(event)
    previousMessage = text ? { id: nextId++, text, points: 0 } : null
    if (previousMessage) added.push(previousMessage)
  }
  if (added.length === 0) return feed
  return { nextId, messages: [...added.reverse(), ...feed.messages].slice(0, VISIBLE_MESSAGES) }
}
