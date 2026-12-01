import { describe, expect, it } from 'vitest'
import { localToWorld, TABLE_TILT, tableToLocal } from './coordinates'

describe('scene coordinates', () => {
  it('puts the centre of the playfield at the origin of the table frame', () => {
    expect(tableToLocal(260, 530)).toEqual({ x: 0, y: 0, z: 0 })
  })

  it('converts millimetres into metres, heights upwards and y towards the player', () => {
    expect(tableToLocal(250, 600, 13.5)).toEqual({ x: -0.01, y: 0.0135, z: 0.07 })
  })

  it('raises the back of the table above the front by 6.5°', () => {
    expect(TABLE_TILT).toBeCloseTo((6.5 * Math.PI) / 180, 12)
    const back = localToWorld(tableToLocal(260, 0))
    const front = localToWorld(tableToLocal(260, 1060))
    expect(back.y - front.y).toBeCloseTo(1.06 * Math.sin(TABLE_TILT), 3)
    expect(back.y - front.y).toBeCloseTo(0.12, 3)
  })
})
