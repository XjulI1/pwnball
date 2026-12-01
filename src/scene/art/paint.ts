import { CanvasTexture, SRGBColorSpace } from 'three'
import { nextRandom, seedRng, TABLE, type Table, type Vec } from '../../engine'
import { PALETTE } from '../palette'
import { artLayout, type ArtInsert, type ArtLayout } from './layout'

type Context = CanvasRenderingContext2D

const PIXELS_PER_MM = 2
const FONT = "ui-monospace, 'SF Mono', Menlo, Consolas, monospace"
const TRACE_COUNT = 140
const TRACE_SEED = 1337

function circle(context: Context, at: Vec, radius: number): void {
  context.beginPath()
  context.arc(at.x, at.y, radius, 0, Math.PI * 2)
}

function paintBoard(context: Context, table: Table): void {
  const gradient = context.createRadialGradient(table.width / 2, table.length * 0.55, 40, table.width / 2, table.length * 0.55, table.length * 0.7)
  gradient.addColorStop(0, '#0b2219')
  gradient.addColorStop(1, PALETTE.playfield)
  context.fillStyle = gradient
  context.fillRect(0, 0, table.width, table.length)
  context.fillStyle = 'rgba(216, 255, 232, 0.07)'
  for (let x = 5; x < table.width; x += 10) {
    for (let y = 5; y < table.length; y += 10) context.fillRect(x - 0.4, y - 0.4, 0.8, 0.8)
  }
}

function paintTraces(context: Context, table: Table): void {
  let state = seedRng(TRACE_SEED)
  const draw = () => {
    const result = nextRandom(state)
    state = result.state
    return result.value
  }
  context.lineCap = 'round'
  context.lineJoin = 'round'
  for (let trace = 0; trace < TRACE_COUNT; trace += 1) {
    let x = Math.round((draw() * table.width) / 10) * 10
    let y = Math.round((draw() * table.length) / 10) * 10
    context.strokeStyle = `rgba(184, 115, 51, ${0.25 + draw() * 0.25})`
    context.lineWidth = 1 + draw() * 1.4
    context.beginPath()
    context.moveTo(x, y)
    const turns = 2 + Math.floor(draw() * 3)
    for (let turn = 0; turn < turns; turn += 1) {
      const length = 20 + draw() * 90
      const heading = Math.floor(draw() * 8) * (Math.PI / 4)
      x += Math.round(Math.cos(heading) * length)
      y += Math.round(Math.sin(heading) * length)
      context.lineTo(x, y)
    }
    context.stroke()
    context.fillStyle = 'rgba(184, 115, 51, 0.6)'
    circle(context, { x, y }, 2.2)
    context.fill()
    context.fillStyle = PALETTE.playfield
    circle(context, { x, y }, 0.9)
    context.fill()
  }
}

function paintOutsideArch(context: Context, table: Table): void {
  const center = { x: table.width / 2, y: table.width / 2 }
  context.fillStyle = PALETTE.cabinet
  context.beginPath()
  context.rect(0, 0, table.width, center.y)
  context.arc(center.x, center.y, table.width / 2, Math.PI, Math.PI * 2, false)
  context.fill('evenodd')
}

function paintLanes(context: Context, table: Table): void {
  const lane = table.shooterLane
  context.fillStyle = 'rgba(0, 0, 0, 0.45)'
  context.fillRect(lane.x, lane.y, table.width - lane.x, table.length - lane.y)
  context.strokeStyle = 'rgba(25, 227, 255, 0.35)'
  context.lineWidth = 1.5
  for (let y = 380; y < 960; y += 40) {
    context.beginPath()
    context.moveTo(lane.x + 6, y + 8)
    context.lineTo((lane.x + table.width) / 2, y)
    context.lineTo(table.width - 6, y + 8)
    context.stroke()
  }
  context.strokeStyle = 'rgba(255, 43, 214, 0.28)'
  context.lineWidth = 2
  for (const [left, right] of [
    [2, 42],
    [444, 484],
  ] as const) {
    context.save()
    context.beginPath()
    context.rect(left, 700, right - left, table.length - 700)
    context.clip()
    for (let y = 680; y < table.length + 40; y += 14) {
      context.beginPath()
      context.moveTo(left, y + 20)
      context.lineTo(right, y)
      context.stroke()
    }
    context.restore()
  }
}

function insertOutline(context: Context, insert: ArtInsert): void {
  if (insert.shape === 'segment') {
    context.beginPath()
    context.rect(insert.at.x - 8.5, insert.at.y - 7, 17, 14)
    return
  }
  circle(context, insert.at, insert.shape === 'ring' ? 25 : insert.shape === 'dot' ? 9.5 : 14)
}

function paintOutlines(context: Context, table: Table, layout: ArtLayout): void {
  context.strokeStyle = 'rgba(216, 255, 232, 0.55)'
  context.lineWidth = 1.2
  for (const collider of table.colliders) {
    if (collider.kind !== 'bumper') continue
    circle(context, collider.capsule.a, collider.capsule.radius + 7)
    context.stroke()
    context.setLineDash([3, 4])
    circle(context, collider.capsule.a, collider.capsule.radius + 13)
    context.stroke()
    context.setLineDash([])
  }
  circle(context, table.saucer.center, 27)
  context.stroke()
  for (const insert of layout.inserts) {
    context.fillStyle = 'rgba(0, 0, 0, 0.65)'
    insertOutline(context, insert)
    context.fill()
    context.strokeStyle = 'rgba(216, 255, 232, 0.4)'
    context.stroke()
  }
}

function paintLabels(context: Context, layout: ArtLayout): void {
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  for (const label of layout.labels) {
    if (label.text === 'PWNBALL') continue
    context.save()
    context.translate(label.at.x, label.at.y)
    if (label.vertical) context.rotate(-Math.PI / 2)
    context.font = `700 ${label.size}px ${FONT}`
    context.fillStyle = PALETTE.silkscreen
    context.fillText(label.text, 0, 0)
    context.restore()
  }
}

function paintLogo(context: Context, layout: ArtLayout): void {
  const { x, y } = layout.logo
  context.save()
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.font = `800 34px ${FONT}`
  context.shadowColor = PALETTE.neon
  context.shadowBlur = 14
  context.fillStyle = PALETTE.neon
  context.fillText('PWNBALL', x, y)
  context.shadowBlur = 0
  context.strokeStyle = 'rgba(57, 255, 136, 0.6)'
  context.lineWidth = 1.5
  context.strokeRect(x - 92, y - 26, 184, 52)
  context.font = `600 9px ${FONT}`
  context.fillStyle = PALETTE.silkscreen
  context.fillText('INTRUSION RÉSEAU · ACCÈS ROOT', x, y + 38)
  context.restore()
}

/** Paints the playfield artwork onto a canvas sized at 2 px per millimetre. */
export function paintPlayfield(canvas: HTMLCanvasElement, table: Table = TABLE): void {
  canvas.width = table.width * PIXELS_PER_MM
  canvas.height = table.length * PIXELS_PER_MM
  const context = canvas.getContext('2d')
  if (!context) return
  const layout = artLayout(table)
  context.scale(PIXELS_PER_MM, PIXELS_PER_MM)
  paintBoard(context, table)
  paintTraces(context, table)
  paintLanes(context, table)
  paintOutlines(context, table, layout)
  paintLabels(context, layout)
  paintLogo(context, layout)
  paintOutsideArch(context, table)
}

/** The painted playfield as a texture, for the browser only. */
export function createPlayfieldTexture(table: Table = TABLE): CanvasTexture {
  const canvas = document.createElement('canvas')
  paintPlayfield(canvas, table)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}
