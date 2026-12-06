import { describe, expect, it } from 'vitest'
import { clampVelocity, sampleVelocity, stepSpin } from './physics'

describe('sampleVelocity', () => {
  it('needs at least two samples', () => {
    expect(sampleVelocity([])).toBe(0)
    expect(sampleVelocity([{ t: 0, angle: 10 }])).toBe(0)
  })

  it('uses the most recent window', () => {
    const samples = [
      { t: 0, angle: 0 },
      { t: 100, angle: 90 },
    ]
    expect(sampleVelocity(samples)).toBeCloseTo(900)
  })

  it('falls back to the whole drag when the window has one sample', () => {
    const samples = [
      { t: 0, angle: 0 },
      { t: 50, angle: 45 },
      { t: 300, angle: 180 },
    ]
    expect(sampleVelocity(samples)).toBeCloseTo(600)
  })
})

describe('stepSpin', () => {
  it('decays velocity and keeps its sign', () => {
    const { state } = stepSpin({ rotation: 0, omega: 100 }, 1)
    expect(state.omega).toBeCloseTo(100 * Math.exp(-0.75) - 20)

    const reversed = stepSpin({ rotation: 0, omega: -100 }, 1)
    expect(reversed.state.omega).toBeCloseTo(-(100 * Math.exp(-0.75) - 20))
  })

  it('advances rotation with the post-decay velocity and normalizes', () => {
    const { state } = stepSpin({ rotation: 350, omega: 360 }, 0.5)
    const expectedOmega = 360 * Math.exp(-0.375) - 10
    expect(state.omega).toBeCloseTo(expectedOmega)
    expect(state.rotation).toBeCloseTo((350 + expectedOmega * 0.5) % 360)
  })

  it('stops below the epsilon', () => {
    const result = stepSpin({ rotation: 0, omega: 5 }, 0.1)
    expect(result.stopped).toBe(true)
    expect(result.state.omega).toBe(0)
  })

  it('reaches a stop from a realistic launch speed', () => {
    let state = { rotation: 0, omega: 2000 }
    let stopped = false
    let iterations = 0
    while (!stopped && iterations < 10_000) {
      const result = stepSpin(state, 1 / 60)
      state = result.state
      stopped = result.stopped
      iterations += 1
    }
    expect(stopped).toBe(true)
    expect(iterations).toBeLessThan(1_500) // under 25s at 60fps
  })
})

describe('clampVelocity', () => {
  it('limits launch speed in both directions', () => {
    expect(clampVelocity(5000)).toBe(3000)
    expect(clampVelocity(-5000)).toBe(-3000)
    expect(clampVelocity(100)).toBe(100)
  })
})
