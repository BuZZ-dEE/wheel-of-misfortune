import { onScopeDispose, ref } from 'vue'
import { angleDelta, normalizeAngle, segmentAtAngle } from '../lib/geometry'
import { clampVelocity, sampleVelocity, stepSpin } from '../lib/physics'
import type { DragSample } from '../lib/physics'

export interface SpinEvents {
  /** Called whenever a new segment passes under the pointer. */
  onTick?: () => void
  /** Called once when the wheel comes to rest with the winning index. */
  onWinner?: (index: number) => void
  /** Faster spin-down and no pointer bounce for motion-sensitive users. */
  reducedMotion?: boolean
}

export function useSpin(count: () => number, events: SpinEvents = {}) {
  const rotation = ref(0)
  const spinning = ref(false)
  const winnerIndex = ref<number | null>(null)
  const tick = ref(0)

  const params = { decay: events.reducedMotion ? 1.6 : 0.75 }

  let continuous = 0
  let omega = 0
  let lastT = 0
  let rafId = 0
  let samples: DragSample[] = []
  let dragPrevAngle: number | null = null
  let lastIndex: number | null = null

  function currentIndex(): number | null {
    return count() < 2 ? null : segmentAtAngle(continuous, count())
  }

  function checkTick(): void {
    const idx = currentIndex()
    if (idx !== lastIndex) {
      if (idx !== null && lastIndex !== null) {
        tick.value += 1
        events.onTick?.()
      }
      lastIndex = idx
    }
  }

  function sync(): void {
    rotation.value = normalizeAngle(continuous)
  }

  function pushSample(): void {
    samples.push({ t: performance.now(), angle: continuous })
    if (samples.length > 32) samples.splice(0, samples.length - 32)
  }

  function stopLoop(): void {
    if (rafId) cancelAnimationFrame(rafId)
    rafId = 0
  }

  function beginLoop(): void {
    spinning.value = true
    lastT = performance.now()
    stopLoop()
    rafId = requestAnimationFrame(frame)
  }

  function frame(t: number): void {
    runFrame(t)
    if (spinning.value) rafId = requestAnimationFrame(frame)
  }

  /** Exposed for tests; the rAF loop calls this each frame. */
  function runFrame(t: number): void {
    const dt = Math.max(0, Math.min((t - lastT) / 1000, 0.05))
    lastT = t
    const result = stepSpin({ rotation: continuous, omega }, dt, params)
    omega = result.state.omega
    continuous = result.state.rotation
    sync()
    checkTick()
    if (result.stopped) {
      spinning.value = false
      omega = 0
      const idx = currentIndex()
      if (idx !== null) {
        winnerIndex.value = idx
        events.onWinner?.(idx)
      }
    }
  }

  function dragStart(angle: number): void {
    stopLoop()
    spinning.value = false
    omega = 0
    winnerIndex.value = null
    dragPrevAngle = angle
    samples = [{ t: performance.now(), angle: continuous }]
  }

  function dragMove(angle: number): void {
    if (dragPrevAngle === null) return
    continuous += angleDelta(dragPrevAngle, angle)
    dragPrevAngle = angle
    pushSample()
    sync()
    checkTick()
  }

  function dragEnd(): void {
    if (dragPrevAngle === null) return
    dragPrevAngle = null
    omega = clampVelocity(sampleVelocity(samples))
    beginLoop()
  }

  function flick(): void {
    stopLoop()
    winnerIndex.value = null
    const speed = 1400 + Math.random() * 1400
    omega = Math.random() < 0.5 ? speed : -speed
    beginLoop()
  }

  onScopeDispose(stopLoop)

  return {
    rotation,
    spinning,
    winnerIndex,
    tick,
    dragStart,
    dragMove,
    dragEnd,
    flick,
    runFrame,
  }
}
