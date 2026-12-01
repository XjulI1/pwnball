import { describe, expect, it } from 'vitest'
import { createGame } from '../engine'
import { hintFor } from './hint'
import { panelPlacement } from './layout'

describe('hint', () => {
  const fresh = createGame(1)

  it('tells how to launch with the keyboard or the finger', () => {
    expect(hintFor(fresh, 'keyboard')).toBe('Maintiens Espace pour lancer')
    expect(hintFor(fresh, 'touch')).toBe('Maintiens Lancer')
  })

  it('announces a lost ball and the end of the game', () => {
    expect(hintFor({ ...fresh, phase: 'ballLost' }, 'keyboard')).toBe('Bille perdue')
    expect(hintFor({ ...fresh, phase: 'gameOver' }, 'touch')).toBe('Partie terminée')
  })

  it('tells about the shield, then the tilt', () => {
    const rolling = { ...fresh, ball: { ...fresh.ball, x: 250, y: 600 } }
    const shielded = { ...rolling, rules: { ...rolling.rules, shieldTicksLeft: 300 } }
    expect(hintFor(shielded, 'keyboard')).toBe('Bouclier actif')
    expect(hintFor({ ...shielded, rules: { ...shielded.rules, tilted: true } }, 'keyboard')).toBe('TILT')
  })

  it('says nothing while the ball rolls', () => {
    expect(hintFor({ ...fresh, ball: { ...fresh.ball, x: 250, y: 600 } }, 'keyboard')).toBe('')
  })
})

describe('panel placement', () => {
  it('puts the panel beside the table on a wide window and above it on a tall one', () => {
    expect(panelPlacement(1280, 800)).toBe('side')
    expect(panelPlacement(390, 844)).toBe('top')
    expect(panelPlacement(844, 390)).toBe('side')
    expect(panelPlacement(700, 500)).toBe('top')
  })
})
