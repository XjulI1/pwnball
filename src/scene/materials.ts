import { Color, DoubleSide, MeshStandardMaterial, type Texture } from 'three'
import { LAMP_IDS, type LampId } from './lampIds'
import { PALETTE } from './palette'

/** Materials shared by the scene parts, one per lamp so each can glow on its own. */
export type SceneMaterials = {
  chrome: MeshStandardMaterial
  ball: MeshStandardMaterial
  rubber: MeshStandardMaterial
  plastic: MeshStandardMaterial
  cabinet: MeshStandardMaterial
  cabinetTrim: MeshStandardMaterial
  playfield: MeshStandardMaterial
  hole: MeshStandardMaterial
  flipperTop: MeshStandardMaterial
  flipperRubber: MeshStandardMaterial
  lamps: Record<LampId, MeshStandardMaterial>
}

/** Colour of each lamp. */
export function lampColor(id: LampId): string {
  if (id.startsWith('bumper:') || id.startsWith('patch:') || id.startsWith('sling:')) return PALETTE.neon
  if (id === 'lane:leftInlane' || id === 'lane:rightInlane') return PALETTE.neon
  if (id.startsWith('lane:')) return id === 'lane:P' || id === 'lane:W' || id === 'lane:N' ? PALETTE.cyan : PALETTE.magenta
  if (id.startsWith('port:')) return PALETTE.amber
  if (id === 'backdoor') return PALETTE.red
  if (id.startsWith('server:')) return PALETTE.violet
  if (id === 'extraBall') return PALETTE.amber
  if (id === 'shield' || id.startsWith('progress:')) return PALETTE.neon
  return PALETTE.cyan
}

const LAMP_BASE = 0.35
const SEGMENT_BASE = 0.08
const LAMP_OPACITY = 0.92
const UNUSED_SEGMENT_OPACITY = 0.2

function lampMaterial(id: LampId): MeshStandardMaterial {
  const color = new Color(lampColor(id))
  return new MeshStandardMaterial({
    color: color.clone().multiplyScalar(id.startsWith('progress:') ? SEGMENT_BASE : LAMP_BASE),
    emissive: color,
    emissiveIntensity: 0,
    roughness: 0.35,
    metalness: 0,
    transparent: true,
    opacity: LAMP_OPACITY,
  })
}

/** Creates the materials of the scene; the playfield receives its painted map later. */
export function createMaterials(playfieldMap: Texture | null = null): SceneMaterials {
  return {
    chrome: new MeshStandardMaterial({ color: PALETTE.chrome, metalness: 1, roughness: 0.22 }),
    ball: new MeshStandardMaterial({ color: '#ffffff', metalness: 1, roughness: 0.06 }),
    rubber: new MeshStandardMaterial({ color: PALETTE.rubber, metalness: 0, roughness: 0.7 }),
    plastic: new MeshStandardMaterial({ color: '#111614', metalness: 0.1, roughness: 0.45 }),
    cabinet: new MeshStandardMaterial({ color: PALETTE.cabinet, metalness: 0.2, roughness: 0.6 }),
    cabinetTrim: new MeshStandardMaterial({ color: PALETTE.neon, emissive: PALETTE.neon, emissiveIntensity: 1.6 }),
    playfield: new MeshStandardMaterial({ color: '#ffffff', map: playfieldMap, metalness: 0.05, roughness: 0.55 }),
    hole: new MeshStandardMaterial({ color: PALETTE.hole, roughness: 1, side: DoubleSide }),
    flipperTop: new MeshStandardMaterial({ color: '#f7faf7', metalness: 0.1, roughness: 0.3 }),
    flipperRubber: new MeshStandardMaterial({ color: '#2bd673', metalness: 0, roughness: 0.6 }),
    lamps: Object.fromEntries(LAMP_IDS.map((id) => [id, lampMaterial(id)])) as Record<LampId, MeshStandardMaterial>,
  }
}

/** Releases every material of the scene. */
export function disposeMaterials(materials: SceneMaterials): void {
  const { lamps, ...shared } = materials
  for (const material of [...Object.values(shared), ...Object.values(lamps)]) material.dispose()
}

const GLOW_AT_REST = 0.12
const GLOW_AT_FULL = 3.4

/** Lights a lamp material for a lamp level from 0 to 1. */
export function setLampGlow(materials: SceneMaterials, id: LampId, level: number): void {
  const lamp = materials.lamps[id]
  if (!id.startsWith('progress:')) {
    lamp.emissiveIntensity = GLOW_AT_REST + GLOW_AT_FULL * level
    return
  }
  lamp.emissiveIntensity = GLOW_AT_FULL * level
  lamp.opacity = level > 0 ? LAMP_OPACITY : UNUSED_SEGMENT_OPACITY
}
