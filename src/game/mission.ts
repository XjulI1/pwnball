import { INTRUSIONS, RANKS, type RulesState } from '../engine'

/** Name of the player's rank. */
export function rankOf(rules: RulesState): string {
  return RANKS[rules.rank] ?? ''
}

/** The intrusion in progress and how far it is, after the network number from the second one. */
export function missionOf(rules: RulesState): string {
  const intrusion = INTRUSIONS[rules.intrusion]
  if (!intrusion) return ''
  const network = rules.network > 1 ? `Réseau ${rules.network} · ` : ''
  return `${network}${intrusion.name} · ${rules.progress} / ${intrusion.goal}`
}
