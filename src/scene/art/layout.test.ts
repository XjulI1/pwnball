import { describe, expect, it } from 'vitest'
import { TABLE } from '../../engine'
import { artLayout } from './layout'

const THEME = ['P', 'W', 'N', ':22', ':80', ':443', 'BACKDOOR', 'TUNNEL', 'PATCH', 'ROLLBACK', 'FW-1', 'FW-2', 'FW-3', 'PWNBALL', '×2', '×3', '×4', '×5', 'EXTRA', 'BOUCLIER']

describe('art layout', () => {
  const layout = artLayout()

  it('prints each inscription of the theme once', () => {
    expect(layout.labels.map((label) => label.text).sort()).toEqual([...THEME].sort())
  })

  it('puts each inscription within 60 mm of its element, inside the playfield', () => {
    for (const label of layout.labels) {
      expect(label.at.x).toBeGreaterThan(0)
      expect(label.at.x).toBeLessThan(TABLE.width)
      expect(label.at.y).toBeGreaterThan(0)
      expect(label.at.y).toBeLessThan(TABLE.length)
      if (!label.anchor) continue
      expect(Math.hypot(label.at.x - label.anchor.x, label.at.y - label.anchor.y), label.text).toBeLessThan(60)
    }
  })

  it('lays an insert under each sensor and in front of each target', () => {
    for (const sensor of TABLE.sensors) {
      expect(layout.inserts).toContainEqual(expect.objectContaining({ lamp: `lane:${sensor.id}`, at: sensor.center }))
    }
    for (const lamp of ['port:22', 'port:80', 'port:443', 'patch:A', 'patch:B']) {
      expect(layout.inserts.filter((insert) => insert.lamp === lamp)).toHaveLength(1)
    }
    expect(layout.inserts.map((insert) => insert.lamp)).toEqual(expect.arrayContaining(['backdoor', 'orbit', 'shooter']))
  })
  it('lays the inserts of the rules with their inscriptions', () => {
    const expected: [string, string][] = [
      ['multiplier:2', '×2'],
      ['multiplier:3', '×3'],
      ['multiplier:4', '×4'],
      ['multiplier:5', '×5'],
      ['extraBall', 'EXTRA'],
      ['shield', 'BOUCLIER'],
    ]
    for (const [lamp, text] of expected) {
      const insert = layout.inserts.find((entry) => entry.lamp === lamp)
      const label = layout.labels.find((entry) => entry.text === text)
      expect(insert, lamp).toBeDefined()
      expect(Math.hypot((label?.at.x ?? 0) - (insert?.at.x ?? 0), (label?.at.y ?? 0) - (insert?.at.y ?? 0))).toBeLessThan(60)
    }
    expect(layout.inserts.find((entry) => entry.lamp === 'extraBall')?.at).toEqual({ x: 140, y: 300 })
    expect(layout.inserts.find((entry) => entry.lamp === 'multiplier:2')?.at).toEqual({ x: 213, y: 850 })
    expect(layout.inserts.find((entry) => entry.lamp === 'shield')?.at).toEqual({ x: 243, y: 905 })
  })
})
