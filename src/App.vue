<script setup lang="ts">
import { computed, ref } from 'vue'
import Pointer from './components/Pointer.vue'
import SegmentEditor from './components/SegmentEditor.vue'
import SpinControls from './components/SpinControls.vue'
import Wheel from './components/Wheel.vue'
import { useSegments } from './composables/useSegments'
import { useSpin } from './composables/useSpin'
import { playTick, resumeAudio } from './lib/sound'

const reducedMotion =
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

const { segments, add, remove, rename, clear, canSpin } = useSegments()

const history = ref<string[]>([])
const soundEnabled = ref(true)

const {
  rotation,
  spinning,
  winnerIndex,
  tick,
  dragStart,
  dragMove,
  dragEnd,
  flick,
} = useSpin(() => segments.value.length, {
  reducedMotion,
  onTick: () => {
    if (soundEnabled.value) playTick()
  },
  onWinner: (index) => {
    const segment = segments.value[index]
    if (segment) history.value = [segment.label, ...history.value].slice(0, 20)
  },
})

const winner = computed(() =>
  winnerIndex.value === null
    ? null
    : (segments.value[winnerIndex.value] ?? null),
)
</script>

<template>
  <div class="app">
    <header>
      <h1>Wheel of Misfortune</h1>
      <label class="sound-toggle">
        <input v-model="soundEnabled" type="checkbox" />
        Sound
      </label>
    </header>

    <main>
      <section class="wheel-column" @pointerdown="resumeAudio">
        <div class="wheel-wrap">
          <Wheel
            :segments="segments"
            :rotation="rotation"
            :spinning="spinning"
            :active-index="winnerIndex"
            @drag-start="dragStart"
            @drag-move="dragMove"
            @drag-end="dragEnd"
          />
          <Pointer :tick="tick" :reduced-motion="reducedMotion" />
        </div>
        <p v-if="segments.length < 2" class="hint">
          Add at least two misfortunes below to get the wheel going.
        </p>
        <SpinControls
          :can-spin="canSpin"
          :spinning="spinning"
          :winner="winner?.label ?? null"
          @spin="flick"
        />
        <div v-if="history.length" class="history">
          <h2>Recent spins</h2>
          <ol>
            <li v-for="(label, index) in history" :key="index">{{ label }}</li>
          </ol>
        </div>
      </section>

      <SegmentEditor
        :segments="segments"
        @add="add"
        @rename="rename"
        @remove="remove"
        @clear="clear"
      />
    </main>
  </div>
</template>

<style scoped>
.app {
  max-width: 1100px;
  margin: 0 auto;
  padding: 1rem;
}
header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}
h1 {
  margin: 0;
  font-size: 1.4rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
.sound-toggle {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.9rem;
  color: rgba(232, 236, 245, 0.75);
}
main {
  display: grid;
  gap: 1.5rem;
  grid-template-columns: 1fr;
  margin-top: 1rem;
}
@media (min-width: 860px) {
  main {
    grid-template-columns: minmax(0, 1fr) 340px;
    align-items: start;
  }
}
.wheel-column {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}
.wheel-wrap {
  position: relative;
  width: min(92vw, 480px);
  touch-action: none;
}
.hint {
  margin: 0;
  text-align: center;
  color: rgba(232, 236, 245, 0.7);
}
.history {
  width: min(92vw, 480px);
}
.history h2 {
  font-size: 1rem;
}
.history ol {
  margin: 0;
  padding-left: 1.4rem;
  color: rgba(232, 236, 245, 0.8);
}
</style>
