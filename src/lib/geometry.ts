export const DEG = Math.PI / 180

/** Maps any angle to [0, 360). */
export function normalizeAngle(deg: number): number {
  return ((deg % 360) + 360) % 360
}

/** Shortest signed delta from `from` to `to` in (-180, 180]. */
export function angleDelta(from: number, to: number): number {
  const d = normalizeAngle(to - from)
  return d > 180 ? d - 360 : d
}

/**
 * Converts polar to cartesian coordinates.
 * Angles in degrees: 0 points up, increasing clockwise.
 */
export function polarToCartesian(
  cx: number,
  cy: number,
  r: number,
  angleDeg: number,
): { x: number; y: number } {
  const rad = angleDeg * DEG
  return { x: cx + r * Math.sin(rad), y: cy - r * Math.cos(rad) }
}

/** SVG path for a wedge from `startDeg` to `endDeg` (clockwise), both [0, 360]. */
export function wedgePath(
  cx: number,
  cy: number,
  r: number,
  startDeg: number,
  endDeg: number,
): string {
  const span = endDeg - startDeg
  if (span >= 359.999) {
    const top = polarToCartesian(cx, cy, r, 0)
    const bottom = polarToCartesian(cx, cy, r, 180)
    return [
      `M ${top.x} ${top.y}`,
      `A ${r} ${r} 0 1 1 ${bottom.x} ${bottom.y}`,
      `A ${r} ${r} 0 1 1 ${top.x} ${top.y}`,
      'Z',
    ].join(' ')
  }
  const start = polarToCartesian(cx, cy, r, startDeg)
  const end = polarToCartesian(cx, cy, r, endDeg)
  const largeArc = span > 180 ? 1 : 0
  return [
    `M ${cx} ${cy}`,
    `L ${start.x} ${start.y}`,
    `A ${r} ${r} 0 ${largeArc} 1 ${end.x} ${end.y}`,
    'Z',
  ].join(' ')
}

/**
 * Index of the segment sitting under a fixed pointer at the top (0 degrees)
 * when the wheel is rotated clockwise by `rotationDeg`. Returns null if there
 * are no segments.
 */
export function segmentAtAngle(
  rotationDeg: number,
  count: number,
): number | null {
  if (count < 1) return null
  const step = 360 / count
  const local = normalizeAngle(-rotationDeg)
  return Math.floor(local / step) % count
}
