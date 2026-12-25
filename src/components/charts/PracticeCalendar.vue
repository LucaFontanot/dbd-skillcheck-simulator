<script setup>
  import { computed, ref } from 'vue'

  const props = defineProps({ days: { type: Array, required: true } })

  const STEPS = ['#26231f', '#5a4a22', '#85661f', '#b0831c', '#ffc861']
  const active = ref(null)
  const highest = computed(() => Math.max(1, ...props.days.map(d => d.checks)))
  const weeks = computed(() => props.days.at(-1).week + 1)

  function color (checks) {
    return checks === 0 ? STEPS[0] : STEPS[Math.max(1, Math.ceil((checks / highest.value) * 4))]
  }
  const describe = day => `${new Date(day.time).toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' })}: ${day.checks} checks`
</script>

<template>
  <figure @pointerleave="active = null">
    <div class="grid" :style="{ gridTemplateColumns: `36px repeat(${weeks}, minmax(0, 1fr))` }">
      <span style="grid-area: 1 / 1">Mon</span>
      <span style="grid-area: 4 / 1">Thu</span>
      <span style="grid-area: 7 / 1">Sun</span>

      <i
        v-for="day in days"
        :key="day.time"
        :aria-label="describe(day)"
        role="img"
        :style="{ gridArea: `${day.weekday + 1} / ${day.week + 2}`, background: color(day.checks) }"
        @pointerenter="active = day"
      />
    </div>

    <figcaption>
      <span>{{ active ? describe(active) : 'Point at a day to see its checks' }}</span>
      <span class="scale">Less <i v-for="step in STEPS" :key="step" :style="{ background: step }" /> More</span>
    </figcaption>
  </figure>
</template>

<style scoped>
.grid { display: grid; grid-template-rows: repeat(7, 1fr); gap: 3px; max-width: 520px; }
.grid span { align-self: center; color: var(--dust); font-size: 0.8125rem; line-height: 1; }
.grid i { aspect-ratio: 1; border-radius: 2px; }
.grid i:hover { outline: 2px solid var(--bone); }
figcaption { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 6px 20px; max-width: 520px; margin-top: 12px; color: var(--dust); font-size: 0.9063rem; }
.scale { display: flex; align-items: center; gap: 3px; }
.scale i { width: 12px; height: 12px; border-radius: 2px; }
.scale i:first-of-type { margin-left: 4px; }
.scale i:last-of-type { margin-right: 4px; }
</style>
