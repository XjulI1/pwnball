import { INTRUSIONS, missionTarget, RANKS, type MissionTarget, type RulesState } from '../engine'

/** Name of the player's rank. */
export function rankOf(rules: RulesState): string {
  return RANKS[rules.rank] ?? ''
}

/** What the player must hit, as the panel names it. */
export function targetLabel(target: MissionTarget): string {
  switch (target.kind) {
    case 'bumper':
      return `Pare-feu ${target.id}`
    case 'port':
      return `Port :${target.id}`
    case 'patch':
      return `Patch ${target.id}`
    case 'server':
      return `Serveur ${target.id}`
    case 'lane':
      return `Couloir ${target.id}`
    case 'orbit':
      return 'Tunnel'
    case 'backdoor':
      return 'Backdoor'
  }
}

/** The intrusion in progress, its step and the target to hit, after the network number from the second one. */
export function missionOf(rules: RulesState): string {
  const intrusion = INTRUSIONS[rules.intrusion]
  const target = missionTarget(rules)
  if (!intrusion || !target) return ''
  const network = rules.network > 1 ? `Réseau ${rules.network} · ` : ''
  return `${network}${intrusion.name} · ${rules.progress} / ${intrusion.steps.length} · ${targetLabel(target)}`
}

/** Steps of the intrusion in progress: how many are done, out of how many. */
export type MissionSteps = { done: number; total: number }

/** Steps done and steps in all of the intrusion in progress. */
export function missionStepsOf(rules: RulesState): MissionSteps {
  return { done: rules.progress, total: INTRUSIONS[rules.intrusion]?.steps.length ?? 0 }
}
