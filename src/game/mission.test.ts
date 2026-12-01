import { describe, expect, it } from 'vitest'
import { createGame } from '../engine'
import { missionOf, rankOf } from './mission'

describe('rank and mission', () => {
  const { rules } = createGame(1)

  it('starts as a script kiddie on Reconnaissance', () => {
    expect(rankOf(rules)).toBe('Script kiddie')
    expect(missionOf(rules)).toBe('Reconnaissance · 0 / 3')
  })

  it('shows the network from the second one', () => {
    expect(missionOf({ ...rules, network: 2, intrusion: 3, progress: 1 })).toBe('Réseau 2 · Tunnel · 1 / 2')
    expect(rankOf({ ...rules, rank: 5 })).toBe('Root')
  })
})
