<script setup lang="ts">
import { ref } from 'vue'
import { normalizeAngle } from '../lib/geometry'
import type { Segment } from '../types'
import Wedge from './Wedge.vue'

const props = defineProps<{
  segments: Segment[]
  rotation: number
  spinning: boolean
  activeIndex: number | null
}>()

const emit = defineEmits<{
  'drag-start': [angle: number]
  'drag-move': [angle: number]
  'drag-end': []
}>()

const svgEl = ref<SVGSVGElement | null>(null)
let dragging = false

function angleFrom(event: PointerEvent): number {
  const el = svgEl.value
  if (!el) return 0
  const rect = el.getBoundingClientRect()
  const dx = event.clientX - (rect.left + rect.width / 2)
  const dy = event.clientY - (rect.top + rect.height / 2)
  return normalizeAngle((Math.atan2(dx, -dy) * 180) / Math.PI)
}

function onPointerDown(event: PointerEvent): void {
  if (props.segments.length < 2) return
  dragging = true
  try {
    svgEl.value?.setPointerCapture?.(event.pointerId)
  } catch {
    // pointer capture is best effort (not available in all environments)
  }
  emit('drag-start', angleFrom(event))
}

function onPointerMove(event: PointerEvent): void {
  if (!dragging) return
  emit('drag-move', angleFrom(event))
}

function onPointerUp(): void {
  if (!dragging) return
  dragging = false
  emit('drag-end')
}
</script>

<template>
  <svg
    ref="svgEl"
    class="wheel"
    viewBox="0 0 400 400"
    data-testid="wheel-svg"
    @pointerdown="onPointerDown"
    @pointermove="onPointerMove"
    @pointerup="onPointerUp"
    @pointercancel="onPointerUp"
  >
    <g :transform="`rotate(${rotation} 200 200)`">
      <Wedge
        v-for="(segment, index) in segments"
        :key="segment.id"
        :segment="segment"
        :index="index"
        :count="segments.length"
        :active="!spinning && index === activeIndex"
      />
    </g>
    <circle class="rim" cx="200" cy="200" r="190" />
    <circle class="hub" cx="200" cy="200" r="34" />
  </svg>
</template>

<style scoped>
.wheel {
  display: block;
  width: 100%;
  height: auto;
  cursor: grab;
  user-select: none;
}
.wheel:active {
  cursor: grabbing;
}
.rim {
  fill: none;
  stroke: rgba(255, 255, 255, 0.25);
  stroke-width: 5;
  pointer-events: none;
}
.hub {
  fill: #151b2b;
  stroke: rgba(255, 255, 255, 0.25);
  stroke-width: 4;
  pointer-events: none;
}
</style>
