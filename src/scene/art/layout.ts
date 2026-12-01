import { TABLE, type Table, type Vec } from '../../engine'
import { PROGRESS_LAMPS, type LampId } from '../lampIds'

/** A silkscreen inscription and the table point it designates. */
export type ArtLabel = { text: string; at: Vec; size: number; vertical: boolean; anchor: Vec | null }

/** A lamp insert lying on the playfield: a disc, an arrow pointing to `direction` (degrees), a ring or a bar segment. */
export type ArtInsert = { lamp: LampId; at: Vec; shape: 'disc' | 'dot' | 'arrow' | 'ring' | 'segment'; direction: number }

export type ArtLayout = { logo: Vec; labels: ArtLabel[]; inserts: ArtInsert[] }

const LABEL_BELOW = 45
const BUMPER_LABEL_BELOW = 36
const PORT_LABEL_OFFSET = 45
const PORT_ARROW_OFFSET = 18
const PATCH_ARROW_OFFSET = 18
const LOGO_Y = 640
const RULE_LABEL_BELOW = 18
const MULTIPLIER_ROW = { y: 850, spacing: 20 }
const EXTRA_BALL_OFFSET = { x: 42, y: -40 }
const SHIELD_Y = 905
const MULTIPLIERS = [2, 3, 4, 5] as const
const PROGRESS_BAR = { y: 575, spacing: 22, labelAbove: 20 }
const SERVER_ARROW_OFFSET = 20
const SERVER_LABEL_OFFSET = 40

function middle(a: Vec, b: Vec): Vec {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
}

function offset(point: Vec, direction: Vec, distance: number): Vec {
  return { x: point.x + direction.x * distance, y: point.y + direction.y * distance }
}

function orbitEntrance(table: Table): Vec {
  const guide = table.colliders.filter((collider) => collider.kind === 'wall' && collider.name === 'orbitGuide')
  const bottom = guide.map((collider) => collider.capsule.a).reduce((low, point) => (point.y > low.y ? point : low))
  return { x: bottom.x / 2, y: bottom.y }
}

/** Where the inscriptions and lamp inserts go on the playfield, from the engine table. */
export function artLayout(table: Table = TABLE): ArtLayout {
  const labels: ArtLabel[] = []
  const inserts: ArtInsert[] = []

  for (const sensor of table.sensors) {
    inserts.push({ lamp: `lane:${sensor.id}`, at: sensor.center, shape: 'disc', direction: 0 })
    if (sensor.id === 'P' || sensor.id === 'W' || sensor.id === 'N') {
      labels.push({ text: sensor.id, at: { x: sensor.center.x, y: sensor.center.y + LABEL_BELOW }, size: 22, vertical: false, anchor: sensor.center })
    }
    if (sensor.id === 'rollback') {
      labels.push({ text: 'ROLLBACK', at: { x: sensor.center.x, y: sensor.center.y + 50 }, size: 9, vertical: true, anchor: sensor.center })
    }
  }

  for (const port of table.ports) {
    const face = middle(port.capsule.a, port.capsule.b)
    labels.push({ text: `:${port.id}`, at: { x: face.x - PORT_LABEL_OFFSET, y: face.y }, size: 11, vertical: false, anchor: face })
    inserts.push({ lamp: `port:${port.id}`, at: { x: face.x - PORT_ARROW_OFFSET, y: face.y }, shape: 'arrow', direction: 0 })
  }

  const patches = table.colliders.flatMap((collider) => (collider.kind === 'patch' ? [collider] : []))
  for (const patch of patches) {
    const face = middle(patch.capsule.a, patch.capsule.b)
    inserts.push({ lamp: `patch:${patch.id}`, at: { x: face.x + PATCH_ARROW_OFFSET, y: face.y }, shape: 'arrow', direction: 180 })
  }
  const [first, last] = [patches[0], patches[patches.length - 1]]
  if (first && last) {
    const between = middle(middle(first.capsule.a, first.capsule.b), middle(last.capsule.a, last.capsule.b))
    labels.push({ text: 'PATCH', at: { x: between.x + 30, y: between.y }, size: 8, vertical: true, anchor: between })
  }

  for (const collider of table.colliders) {
    if (collider.kind !== 'server') continue
    const face = middle(collider.capsule.a, collider.capsule.b)
    const along = { x: collider.capsule.b.x - collider.capsule.a.x, y: collider.capsule.b.y - collider.capsule.a.y }
    const size = Math.hypot(along.x, along.y)
    const front = { x: -along.y / size, y: along.x / size }
    const direction = (Math.atan2(-front.y, -front.x) * 180) / Math.PI
    inserts.push({ lamp: `server:${collider.id}`, at: offset(face, front, SERVER_ARROW_OFFSET), shape: 'arrow', direction })
    labels.push({ text: collider.id, at: offset(face, front, SERVER_LABEL_OFFSET), size: 9, vertical: false, anchor: face })
  }

  for (const collider of table.colliders) {
    if (collider.kind !== 'bumper') continue
    const center = collider.capsule.a
    labels.push({ text: collider.id, at: { x: center.x, y: center.y + BUMPER_LABEL_BELOW }, size: 9, vertical: false, anchor: center })
  }

  const saucer = table.saucer.center
  labels.push({ text: 'BACKDOOR', at: { x: saucer.x, y: saucer.y + LABEL_BELOW }, size: 10, vertical: false, anchor: saucer })
  inserts.push({ lamp: 'backdoor', at: saucer, shape: 'ring', direction: 0 })

  const entrance = orbitEntrance(table)
  labels.push({ text: 'TUNNEL', at: { x: entrance.x, y: entrance.y + 50 }, size: 10, vertical: true, anchor: entrance })
  inserts.push({ lamp: 'orbit', at: { x: entrance.x + 52, y: entrance.y - 40 }, shape: 'arrow', direction: -110 })

  const ball = table.plunger.ballStart
  inserts.push({ lamp: 'shooter', at: { x: ball.x, y: ball.y - 110 }, shape: 'arrow', direction: -90 })

  const logoX = (table.flippers.left.pivot.x + table.flippers.right.pivot.x) / 2
  labels.push({ text: 'PWNBALL', at: { x: logoX, y: LOGO_Y }, size: 34, vertical: false, anchor: null })

  const ruleInserts: { lamp: LampId; at: Vec; text: string; shape: ArtInsert['shape'] }[] = [
    ...MULTIPLIERS.map((multiplier, index) => ({
      lamp: `multiplier:${multiplier}` as const,
      at: { x: logoX + (index - (MULTIPLIERS.length - 1) / 2) * MULTIPLIER_ROW.spacing, y: MULTIPLIER_ROW.y },
      text: `×${multiplier}`,
      shape: 'dot' as const,
    })),
    { lamp: 'extraBall', at: { x: saucer.x + EXTRA_BALL_OFFSET.x, y: saucer.y + EXTRA_BALL_OFFSET.y }, text: 'EXTRA', shape: 'disc' },
    { lamp: 'shield', at: { x: logoX, y: SHIELD_Y }, text: 'BOUCLIER', shape: 'disc' },
  ]
  for (const insert of ruleInserts) {
    inserts.push({ lamp: insert.lamp, at: insert.at, shape: insert.shape, direction: 0 })
    labels.push({ text: insert.text, at: { x: insert.at.x, y: insert.at.y + RULE_LABEL_BELOW }, size: 7, vertical: false, anchor: insert.at })
  }

  PROGRESS_LAMPS.forEach((lamp, index) => {
    const x = logoX + (index - (PROGRESS_LAMPS.length - 1) / 2) * PROGRESS_BAR.spacing
    inserts.push({ lamp, at: { x, y: PROGRESS_BAR.y }, shape: 'segment', direction: 0 })
  })
  const bar = { x: logoX, y: PROGRESS_BAR.y }
  labels.push({ text: 'INTRUSION', at: { x: logoX, y: PROGRESS_BAR.y - PROGRESS_BAR.labelAbove }, size: 9, vertical: false, anchor: bar })

  return { logo: { x: logoX, y: LOGO_Y }, labels, inserts }
}
