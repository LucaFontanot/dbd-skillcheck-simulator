<script setup>
  import { useId } from 'vue'

  defineProps({
    label: { type: String, required: true },
    hint: { type: String, default: '' },
    min: { type: Number, required: true },
    max: { type: Number, required: true },
    step: { type: Number, default: 1 },
    initial: { type: Number, default: null },
    format: { type: Function, default: String },
  })
  const model = defineModel({ type: Number })
  const id = useId()
</script>

<template>
  <div class="field">
    <label :for="id">{{ label }}</label>
    <output :for="id">{{ format(model) }}</output>

    <input
      :id="id"
      v-model.number="model"
      :max="max"
      :min="min"
      :step="step"
      type="range"
    >

    <p>
      {{ hint }}
      <button v-if="initial !== null && model !== initial" type="button" @click="model = initial">Reset to {{ format(initial) }}</button>
    </p>
  </div>
</template>

<style scoped>
.field { display: grid; grid-template-columns: 1fr auto; gap: 2px 16px; align-content: start; }
label { font-weight: 600; }
input { grid-column: 1 / -1; width: 100%; height: 32px; margin: 0; accent-color: var(--lamp); cursor: pointer; }
p { grid-column: 1 / -1; min-height: 1.5em; color: var(--mist); font-size: 0.9375rem; line-height: 1.45; }
button { padding: 0; border: 0; background: none; color: var(--lamp); text-decoration: underline; text-underline-offset: 0.2em; cursor: pointer; }
</style>
