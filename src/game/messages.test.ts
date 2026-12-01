import { describe, expect, it } from 'vitest'
import type { GameEvent } from '../engine'
import { appendMessages, createMessageFeed, messageFor } from './messages'

describe('messageFor', () => {
  it.each<[GameEvent, string]>([
    [{ type: 'portDropped', id: '80' }, 'Port 80 fermé'],
    [{ type: 'portBankCompleted' }, 'Scan de ports terminé'],
    [{ type: 'patchHit', id: 'A' }, 'Patch A appliqué'],
    [{ type: 'serverHit', id: 'DNS' }, 'Serveur DNS piraté'],
    [{ type: 'laneEntered', lane: 'W' }, 'Couloir W'],
    [{ type: 'spinnerSpun', turns: 6 }, 'Proxy : 6 tours'],
    [{ type: 'spinnerSpun', turns: 1 }, 'Proxy : 1 tour'],
    [{ type: 'orbitCompleted' }, 'Tunnel traversé'],
    [{ type: 'saucerCaptured' }, 'Backdoor ouverte'],
    [{ type: 'ballLost', ballNumber: 1 }, 'Bille perdue'],
    [{ type: 'ballReady', ballNumber: 2 }, 'Bille 2 prête'],
    [{ type: 'gameOver', score: 1000 }, 'Fin de la partie'],
    [{ type: 'missionStep', intrusion: 0, step: 1, steps: 3, reward: 5000 }, 'Étape 1 / 3'],
    [{ type: 'intrusionCompleted', intrusion: 0, name: 'Reconnaissance', reward: 25000 }, 'Intrusion réussie : Reconnaissance'],
    [{ type: 'rankReached', rank: 1, name: 'Bidouilleur' }, 'Rang : Bidouilleur'],
    [{ type: 'networkStarted', network: 2 }, 'Nouveau réseau : 2'],
    [{ type: 'multiplierRaised', multiplier: 3 }, 'Multiplicateur ×3'],
    [{ type: 'bonusCounted', bonus: 12500, multiplier: 3, points: 37500 }, 'Bonus 12\u00a0500 × 3'],
    [{ type: 'skillShotOffered', lane: 'N' }, "Tir d'adresse : couloir N"],
    [{ type: 'skillShotMade', points: 50000 }, "Tir d'adresse"],
    [{ type: 'ballSaved' }, 'Bouclier : bille rendue'],
    [{ type: 'rollbackFired' }, 'Rollback'],
    [{ type: 'rollbackLit' }, 'Rollback prêt'],
    [{ type: 'extraBallLit' }, 'Bille supplémentaire allumée'],
    [{ type: 'extraBallWon' }, 'Bille supplémentaire'],
    [{ type: 'shootAgain' }, 'Rejoue la bille'],
    [{ type: 'tiltWarning', warnings: 1 }, 'Avertissement 1 / 2'],
    [{ type: 'tilt' }, 'TILT'],
  ])('writes a message for %o', (event, text) => {
    expect(messageFor(event)).toBe(text)
  })

  it.each<GameEvent>([
    { type: 'bumperHit', id: 'FW-1' },
    { type: 'slingshotHit', side: 'left' },
    { type: 'wallHit', material: 'rail', speed: 300 },
    { type: 'laneEntered', lane: 'leftInlane' },
    { type: 'laneEntered', lane: 'rightOutlane' },
    { type: 'laneEntered', lane: 'rollback' },
    { type: 'laneLit', lane: 'P' },
  ])('stays quiet for %o', (event) => {
    expect(messageFor(event)).toBeNull()
  })
})

describe('message feed', () => {
  it('attaches the points of an event to its message', () => {
    const feed = appendMessages(createMessageFeed(), [
      { type: 'portDropped', id: '80' },
      { type: 'pointsAwarded', points: 5000, source: 'port:80' },
    ])
    expect(feed.messages).toEqual([{ id: 1, text: 'Port 80 fermé', points: 5000 }])
  })

  it('lists the completed bank above the last port', () => {
    const feed = appendMessages(createMessageFeed(), [
      { type: 'portDropped', id: '443' },
      { type: 'pointsAwarded', points: 5000, source: 'port:443' },
      { type: 'portBankCompleted' },
      { type: 'pointsAwarded', points: 25000, source: 'portBank' },
    ])
    expect(feed.messages.map((message) => [message.text, message.points])).toEqual([
      ['Scan de ports terminé', 25000],
      ['Port 443 fermé', 5000],
    ])
  })

  it('ignores the points of a quiet event', () => {
    const feed = appendMessages(createMessageFeed(), [
      { type: 'bumperHit', id: 'FW-1' },
      { type: 'pointsAwarded', points: 1000, source: 'FW-1' },
    ])
    expect(feed.messages).toEqual([])
  })

  it('keeps the four latest messages, newest first', () => {
    const events: GameEvent[] = [1, 2, 3, 4, 5, 6].map((turns) => ({ type: 'spinnerSpun', turns }))
    const feed = appendMessages(createMessageFeed(), events)
    expect(feed.messages.map((message) => message.text)).toEqual([
      'Proxy : 6 tours',
      'Proxy : 5 tours',
      'Proxy : 4 tours',
      'Proxy : 3 tours',
    ])
    expect(feed.messages[0]?.id).toBe(6)
  })
  it('lists a completed intrusion with its reward, then the new rank', () => {
    const feed = appendMessages(createMessageFeed(), [
      { type: 'laneEntered', lane: 'W' },
      { type: 'pointsAwarded', points: 2500, source: 'W' },
      { type: 'intrusionCompleted', intrusion: 0, name: 'Reconnaissance', reward: 25000 },
      { type: 'pointsAwarded', points: 25000, source: 'intrusion:1' },
      { type: 'rankReached', rank: 1, name: 'Bidouilleur' },
    ])
    expect(feed.messages.map((message) => [message.text, message.points])).toEqual([
      ['Rang : Bidouilleur', 0],
      ['Intrusion réussie : Reconnaissance', 25000],
      ['Couloir W', 2500],
    ])
  })

  it('shows the bonus count with its points', () => {
    const feed = appendMessages(createMessageFeed(), [
      { type: 'bonusCounted', bonus: 12500, multiplier: 3, points: 37500 },
      { type: 'pointsAwarded', points: 37500, source: 'bonus' },
    ])
    expect(feed.messages).toEqual([{ id: 1, text: 'Bonus 12\u00a0500 × 3', points: 37500 }])
  })
})
