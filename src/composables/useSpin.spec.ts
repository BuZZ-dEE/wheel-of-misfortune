import { describe, expect, it } from 'vitest'
import { useSpin } from './useSpin'

function settle(spin: ReturnType<typeof useSpin>, maxFrames = 3000): void {
  let t = 0
  for (let i = 0; i < maxFrames && spin.spinning.value; i++) {
    t += 1000 / 60
    spin.runFrame(t)
  }
}

describe('useSpin', () => {
  it('a flick decays to a stop and announces the matching winner', () => {
    const winners: number[] = []
    const spin = useSpin(() => 4, { onWinner: (i) => winners.push(i) })

    spin.flick()
    expect(spin.spinning.value).toBe(true)

    settle(spin)
    expect(spin.spinning.value).toBe(false)
    expect(winners).toHaveLength(1)
    expect(spin.winnerIndex.value).toBe(winners[0])
    expect(spin.rotation.value).toBeGreaterThanOrEqual(0)
    expect(spin.rotation.value).toBeLessThan(360)
  })

  it('ticks while segments pass the pointer', () => {
    const spin = useSpin(() => 8)
    spin.flick()
    settle(spin)
    expect(spin.tick.value).toBeGreaterThan(0)
  })

  it('a gentle drag release still settles on the current segment', () => {
    const spin = useSpin(() => 4)
    spin.dragStart(0)
    spin.dragEnd()
    settle(spin)
    expect(spin.winnerIndex.value).toBe(0)
    expect(spin.spinning.value).toBe(false)
  })

  it('dragging rotates by the shortest pointer delta', () => {
    const spin = useSpin(() => 4)
    spin.dragStart(350)
    spin.dragMove(10)
    expect(spin.rotation.value).toBeCloseTo(20, 1)
    spin.dragMove(350)
    expect(spin.rotation.value).toBeCloseTo(0, 1)
  })

  it('ignores drag moves without a preceding drag start', () => {
    const spin = useSpin(() => 4)
    spin.dragMove(90)
    expect(spin.rotation.value).toBe(0)
    spin.dragEnd()
    expect(spin.spinning.value).toBe(false)
  })

  it('starting a drag interrupts a running spin', () => {
    const spin = useSpin(() => 4)
    spin.flick()
    expect(spin.spinning.value).toBe(true)
    spin.dragStart(0)
    expect(spin.spinning.value).toBe(false)
  })
})
