import { describe, expect, it } from 'vitest'
import { createGame } from '../engine'
import { missionOf, missionStepsOf, rankOf, targetLabel } from './mission'

describe('rank and mission', () => {
  const { rules } = createGame(1)

  it('starts as a script kiddie on Reconnaissance, aiming at the W lane', () => {
    expect(rankOf(rules)).toBe('Script kiddie')
    expect(missionOf(rules)).toBe('Reconnaissance · 0 / 5 · Couloir W')
    expect(missionStepsOf(rules)).toEqual({ done: 0, total: 5 })
  })

  it('shows the network from the second one and the target of the step', () => {
    expect(missionOf({ ...rules, network: 2, intrusion: 3, progress: 1 })).toBe('Réseau 2 · Tunnel · 1 / 7 · Tunnel')
    expect(missionStepsOf({ ...rules, intrusion: 3, progress: 1 })).toEqual({ done: 1, total: 7 })
    expect(rankOf({ ...rules, rank: 5 })).toBe('Root')
  })

  it('names every kind of target', () => {
    expect(targetLabel({ kind: 'bumper', id: 'FW-1' })).toBe('Pare-feu FW-1')
    expect(targetLabel({ kind: 'port', id: '443' })).toBe('Port :443')
    expect(targetLabel({ kind: 'patch', id: 'B' })).toBe('Patch B')
    expect(targetLabel({ kind: 'server', id: 'DNS' })).toBe('Serveur DNS')
    expect(targetLabel({ kind: 'lane', id: 'P' })).toBe('Couloir P')
    expect(targetLabel({ kind: 'orbit' })).toBe('Tunnel')
    expect(targetLabel({ kind: 'backdoor' })).toBe('Backdoor')
  })
})
