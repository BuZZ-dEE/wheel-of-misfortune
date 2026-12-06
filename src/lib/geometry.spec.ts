import { describe, expect, it } from 'vitest'
import {
  angleDelta,
  normalizeAngle,
  polarToCartesian,
  segmentAtAngle,
  wedgePath,
} from './geometry'

describe('normalizeAngle', () => {
  it('maps negatives into [0, 360)', () => {
    expect(normalizeAngle(-90)).toBe(270)
    expect(normalizeAngle(-360)).toBe(0)
  })

  it('wraps large angles', () => {
    expect(normalizeAngle(360)).toBe(0)
    expect(normalizeAngle(725)).toBe(5)
  })
})

describe('angleDelta', () => {
  it('returns the shortest signed path', () => {
    expect(angleDelta(350, 10)).toBeCloseTo(20)
    expect(angleDelta(10, 350)).toBeCloseTo(-20)
    expect(angleDelta(0, 90)).toBeCloseTo(90)
  })
})

describe('polarToCartesian', () => {
  it('uses 0 degrees up and clockwise growth', () => {
    const cases: Array<[number, { x: number; y: number }]> = [
      [0, { x: 0, y: -10 }],
      [90, { x: 10, y: 0 }],
      [180, { x: 0, y: 10 }],
      [270, { x: -10, y: 0 }],
    ]
    for (const [angle, expected] of cases) {
      const point = polarToCartesian(0, 0, 10, angle)
      expect(point.x).toBeCloseTo(expected.x)
      expect(point.y).toBeCloseTo(expected.y)
    }
  })
})

describe('wedgePath', () => {
  it('builds a clockwise arc for small wedges', () => {
    const path = wedgePath(200, 200, 190, 0, 90)
    expect(path.startsWith('M 200 200 L ')).toBe(true)
    expect(path).toContain('A 190 190 0 0 1 ')
  })

  it('flags large arcs', () => {
    expect(wedgePath(200, 200, 190, 0, 270)).toContain('A 190 190 0 1 1 ')
  })

  it('draws a full circle for a 360 degree span', () => {
    const path = wedgePath(200, 200, 190, 0, 360)
    expect(path.match(/A 190 190 0 1 1/g)).toHaveLength(2)
  })
})

describe('segmentAtAngle', () => {
  it('returns null without segments', () => {
    expect(segmentAtAngle(0, 0)).toBeNull()
  })

  it('resolves the segment under a pointer at the top', () => {
    expect(segmentAtAngle(0, 4)).toBe(0)
    expect(segmentAtAngle(-45, 4)).toBe(0)
    expect(segmentAtAngle(-90, 4)).toBe(1)
    expect(segmentAtAngle(45, 4)).toBe(3)
    expect(segmentAtAngle(-405, 4)).toBe(0)
  })

  it('handles a two-segment wheel at the boundary', () => {
    expect(segmentAtAngle(-1, 2)).toBe(0)
    expect(segmentAtAngle(-180, 2)).toBe(1)
  })

  it('handles a single segment', () => {
    expect(segmentAtAngle(123, 1)).toBe(0)
  })
})
