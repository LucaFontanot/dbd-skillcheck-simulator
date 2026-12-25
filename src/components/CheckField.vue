<script setup>
  defineProps({
    label: { type: String, required: true },
    hint: { type: String, default: '' },
  })
  const model = defineModel({ type: Boolean })
</script>

<template>
  <label>
    <input v-model="model" type="checkbox">
    <span><strong>{{ label }}</strong><span v-if="hint">{{ hint }}</span></span>
  </label>
</template>

<style scoped>
label { display: flex; gap: 12px; padding: 6px 0; cursor: pointer; }
input { flex: none; width: 22px; height: 22px; margin: 2px 0 0; accent-color: var(--lamp); }
span { display: grid; }
strong { font-weight: 600; }
strong + span { color: var(--dust); font-size: 0.9375rem; line-height: 1.45; }
</style>
