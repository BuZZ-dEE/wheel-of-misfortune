<script setup lang="ts">
import { computed } from 'vue'
import { wedgePath } from '../lib/geometry'
import type { Segment } from '../types'

const props = defineProps<{
  segment: Segment
  index: number
  count: number
  active?: boolean
}>()

const CX = 200
const CY = 200
const R = 190

const step = computed(() => 360 / props.count)
const start = computed(() => props.index * step.value)
const mid = computed(() => start.value + step.value / 2)

const path = computed(() =>
  wedgePath(CX, CY, R, start.value, start.value + step.value),
)

const fontSize = computed(() =>
  Math.min(24, Math.max(11, 6 + step.value * 0.5)),
)
const showLabel = computed(() => step.value >= 14)

const truncated = computed(() => {
  const maxChars = Math.max(3, Math.floor(130 / (fontSize.value * 0.58)))
  const label = props.segment.label
  return label.length > maxChars ? `${label.slice(0, maxChars - 1)}…` : label
})

const textX = computed(() => {
  const textLen = truncated.value.length * fontSize.value * 0.58
  return Math.max(CX + 44, CX + R - 14 - textLen / 2)
})

const flipped = computed(() => mid.value > 90 && mid.value < 270)
</script>

<template>
  <g :data-wedge="segment.id">
    <path
      :d="path"
      :fill="segment.color"
      :class="{ active }"
      stroke="rgba(255, 255, 255, 0.5)"
      stroke-width="2"
    />
    <g v-if="showLabel" :transform="`rotate(${mid - 90} ${CX} ${CY})`">
      <text
        :x="textX"
        :y="CY"
        :font-size="fontSize"
        :transform="flipped ? `rotate(180 ${textX} ${CY})` : undefined"
        text-anchor="middle"
        dominant-baseline="central"
        class="label"
      >
        {{ truncated }}
      </text>
    </g>
  </g>
</template>

<style scoped>
path.active {
  stroke: #ffd166;
  stroke-width: 5;
}
.label {
  font-weight: 700;
  fill: #fff;
  stroke: rgba(0, 0, 0, 0.4);
  stroke-width: 3;
  paint-order: stroke;
  pointer-events: none;
  user-select: none;
}
</style>
