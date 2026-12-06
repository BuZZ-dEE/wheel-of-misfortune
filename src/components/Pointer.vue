<script setup lang="ts">
import { ref, watch } from 'vue'

const props = defineProps<{
  /** Increments each time a segment passes the pointer. */
  tick: number
  reducedMotion?: boolean
}>()

const shapeEl = ref<SVGPathElement | null>(null)

watch(
  () => props.tick,
  (value) => {
    if (!value || props.reducedMotion) return
    shapeEl.value?.animate(
      [
        { transform: 'rotate(0deg)' },
        { transform: 'rotate(-22deg)' },
        { transform: 'rotate(0deg)' },
      ],
      { duration: 160, easing: 'ease-out' },
    )
  },
)
</script>

<template>
  <svg class="pointer" viewBox="0 0 40 44" aria-hidden="true">
    <path
      ref="shapeEl"
      class="pointer-shape"
      d="M20 40 L5 10 Q20 -1 35 10 Z"
      fill="#e63946"
      stroke="#fff"
      stroke-width="2"
      stroke-linejoin="round"
    />
  </svg>
</template>

<style scoped>
.pointer {
  position: absolute;
  top: -1%;
  left: 50%;
  width: 11%;
  transform: translateX(-50%);
  filter: drop-shadow(0 2px 3px rgba(0, 0, 0, 0.5));
  pointer-events: none;
}
.pointer-shape {
  transform-box: fill-box;
  transform-origin: 50% 15%;
}
@media (prefers-reduced-motion: reduce) {
  .pointer-shape {
    animation: none;
  }
}
</style>
