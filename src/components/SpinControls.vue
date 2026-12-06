<script setup lang="ts">
defineProps<{
  canSpin: boolean
  spinning: boolean
  winner: string | null
}>()

const emit = defineEmits<{ spin: [] }>()
</script>

<template>
  <div class="controls">
    <button
      class="spin-button"
      data-testid="spin-button"
      :disabled="!canSpin || spinning"
      @click="emit('spin')"
    >
      {{ spinning ? 'Spinning…' : 'SPIN' }}
    </button>
    <p v-if="winner && !spinning" class="result" data-testid="result">
      {{ winner }}
    </p>
    <p v-else class="result placeholder">Drag the wheel or press SPIN</p>
  </div>
</template>

<style scoped>
.controls {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.6rem;
}
.spin-button {
  padding: 0.8rem 2.6rem;
  font-size: 1.1rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  border: none;
  border-radius: 999px;
  background: #ffd166;
  color: #10141f;
  cursor: pointer;
  transition: transform 0.1s ease;
}
.spin-button:not(:disabled):hover {
  transform: scale(1.04);
}
.spin-button:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.result {
  margin: 0;
  min-height: 2rem;
  font-size: 1.4rem;
  font-weight: 800;
  color: #ffd166;
  text-align: center;
}
.result.placeholder {
  font-size: 0.9rem;
  font-weight: 400;
  color: rgba(232, 236, 245, 0.55);
}
</style>
