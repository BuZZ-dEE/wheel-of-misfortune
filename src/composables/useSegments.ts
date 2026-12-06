import { computed, ref, watch } from 'vue'
import type { Segment } from '../types'

export const STORAGE_KEY = 'wheel-of-misfortune/segments/v1'
export const MAX_SEGMENTS = 100
export const MAX_LABEL_LENGTH = 40

const GOLDEN_ANGLE = 137.508

function isSegment(value: unknown): value is Segment {
  if (typeof value !== 'object' || value === null) return false
  const s = value as Segment
  return (
    typeof s.id === 'string' &&
    typeof s.label === 'string' &&
    typeof s.color === 'string'
  )
}

export function loadSegments(): Segment[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(isSegment).slice(0, MAX_SEGMENTS)
  } catch {
    return []
  }
}

export function useSegments() {
  const segments = ref<Segment[]>(loadSegments())
  let hueCursor = segments.value.length * GOLDEN_ANGLE

  watch(
    segments,
    (list) => {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
      } catch {
        // storage full or unavailable; keep working in memory
      }
    },
    { deep: true, flush: 'sync' },
  )

  function add(rawLabel: string): Segment | null {
    const label = rawLabel.trim().slice(0, MAX_LABEL_LENGTH)
    if (!label || segments.value.length >= MAX_SEGMENTS) return null
    hueCursor = (hueCursor + GOLDEN_ANGLE) % 360
    const segment: Segment = {
      id: crypto.randomUUID(),
      label,
      color: `hsl(${hueCursor.toFixed(1)} 68% 56%)`,
    }
    segments.value = [...segments.value, segment]
    return segment
  }

  function remove(id: string): void {
    segments.value = segments.value.filter((s) => s.id !== id)
  }

  function rename(id: string, rawLabel: string): void {
    const label = rawLabel.trim().slice(0, MAX_LABEL_LENGTH)
    if (!label) return
    segments.value = segments.value.map((s) =>
      s.id === id ? { ...s, label } : s,
    )
  }

  function clear(): void {
    segments.value = []
  }

  const canSpin = computed(() => segments.value.length >= 2)

  return { segments, add, remove, rename, clear, canSpin }
}
