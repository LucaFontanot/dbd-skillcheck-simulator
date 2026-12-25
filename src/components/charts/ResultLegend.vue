<script setup>
  import { RESULT_KINDS, RESULT_LABELS } from '@/plugins/store/statsCompute'
</script>

<template>
  <ul class="legend">
    <li v-for="kind in RESULT_KINDS" :key="kind"><i :class="kind" />{{ RESULT_LABELS[kind] }}</li>
  </ul>
</template>

<style scoped>
.legend { display: flex; gap: 18px; list-style: none; font-size: 0.9375rem; }
li { display: flex; align-items: center; gap: 7px; }
i { width: 12px; height: 12px; border-radius: 2px; }
.great { background: var(--c-great); }
.good { background: var(--c-good); }
.fail { background: var(--c-fail); }
</style>
