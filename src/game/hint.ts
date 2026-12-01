import { isBallReadyToLaunch, isShieldUp, type GameState } from '../engine'
import type { InputMode } from './controls'

/** What the player should do now, or an empty string while the ball rolls. */
export function hintFor(state: GameState, mode: InputMode): string {
  if (state.phase === 'ballLost') return 'Bille perdue'
  if (state.phase === 'gameOver') return 'Partie terminée'
  if (state.rules.tilted) return 'TILT'
  if (isBallReadyToLaunch(state)) return mode === 'touch' ? 'Maintiens Lancer' : 'Maintiens Espace pour lancer'
  if (isShieldUp(state.rules)) return 'Bouclier actif'
  return ''
}
