<script setup lang="ts">
import { ref } from 'vue'
import { MAX_SEGMENTS, MAX_LABEL_LENGTH } from '../composables/useSegments'
import type { Segment } from '../types'

defineProps<{ segments: Segment[] }>()

const emit = defineEmits<{
  add: [label: string]
  rename: [id: string, label: string]
  remove: [id: string]
  clear: []
}>()

const newLabel = ref('')

function submit(): void {
  if (!newLabel.value.trim()) return
  emit('add', newLabel.value)
  newLabel.value = ''
}

function onRename(id: string, event: Event): void {
  emit('rename', id, (event.target as HTMLInputElement).value)
}

function onClear(): void {
  if (window.confirm('Remove all segments?')) emit('clear')
}
</script>

<template>
  <section class="editor" aria-label="Segment editor">
    <h2>
      Misfortunes
      <span class="count">({{ segments.length }}/{{ MAX_SEGMENTS }})</span>
    </h2>
    <form class="add-row" @submit.prevent="submit">
      <input
        v-model="newLabel"
        data-testid="editor-add-input"
        type="text"
        :maxlength="MAX_LABEL_LENGTH"
        placeholder="e.g. Wash the dishes"
        aria-label="New segment label"
      />
      <button
        type="submit"
        data-testid="editor-add"
        :disabled="!newLabel.trim()"
      >
        Add
      </button>
    </form>
    <ul v-if="segments.length">
      <li v-for="segment in segments" :key="segment.id">
        <span
          class="swatch"
          :style="{ background: segment.color }"
          aria-hidden="true"
        />
        <input
          :value="segment.label"
          :maxlength="MAX_LABEL_LENGTH"
          :aria-label="`Rename ${segment.label}`"
          @change="onRename(segment.id, $event)"
        />
        <button
          type="button"
          class="remove"
          :aria-label="`Remove ${segment.label}`"
          @click="emit('remove', segment.id)"
        >
          ✕
        </button>
      </li>
    </ul>
    <p v-else class="empty">No misfortunes yet. Add at least two to spin.</p>
    <button v-if="segments.length" type="button" class="clear" @click="onClear">
      Clear all
    </button>
  </section>
</template>

<style scoped>
.editor {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  padding: 1rem;
  border-radius: 12px;
  background: #171d2c;
}
h2 {
  margin: 0;
  font-size: 1rem;
}
.count {
  font-weight: 400;
  color: rgba(232, 236, 245, 0.55);
}
.add-row {
  display: flex;
  gap: 0.5rem;
}
input {
  flex: 1;
  min-width: 0;
  padding: 0.5rem 0.6rem;
  border: 1px solid #2a3245;
  border-radius: 8px;
  background: #10141f;
  color: inherit;
}
ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  max-height: 320px;
  overflow-y: auto;
}
li {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
.swatch {
  flex: none;
  width: 1rem;
  height: 1rem;
  border-radius: 4px;
}
.remove {
  flex: none;
  border: none;
  background: none;
  color: #ff6b6b;
  font-size: 1rem;
  cursor: pointer;
}
.empty {
  margin: 0;
  color: rgba(232, 236, 245, 0.55);
}
.clear {
  align-self: flex-start;
  padding: 0.3rem 0.8rem;
  border: 1px solid rgba(255, 107, 107, 0.4);
  border-radius: 8px;
  background: none;
  color: #ff6b6b;
  cursor: pointer;
}
</style>
