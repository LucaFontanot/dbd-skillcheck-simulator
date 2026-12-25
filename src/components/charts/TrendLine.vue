<script setup>
  import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

  const props = defineProps({
    points: { type: Array, required: true },
    unit: { type: String, required: true },
  })

  const HEIGHT = 220
  const PAD = { left: 44, right: 46, top: 14, bottom: 28 }
  const plot = ref(null)
  const width = ref(600)
  const active = ref(null)
  let observer = null

  const x = i => PAD.left + (props.points.length === 1 ? 0.5 : i / (props.points.length - 1)) * (width.value - PAD.left - PAD.right)
  const y = value => PAD.top + (1 - value / 100) * (HEIGHT - PAD.top - PAD.bottom)
  const line = computed(() => props.points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p.smooth).toFixed(1)}`).join(''))
  const area = computed(() => `${line.value}L${x(props.points.length - 1)} ${y(0)}L${x(0)} ${y(0)}Z`)
  const last = computed(() => props.points.at(-1))
  const dateOf = time => new Date(time).toLocaleDateString('en', { month: 'short', day: 'numeric' })
  const timeOf = time => new Date(time).toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit', hour12: false })
  const label = point => props.unit === 'day' ? dateOf(point.time) : `${dateOf(point.time)}, ${timeOf(point.time)}`

  function track (event) {
    const position = event.clientX - plot.value.getBoundingClientRect().left
    const share = (position - PAD.left) / (width.value - PAD.left - PAD.right)
    active.value = Math.max(0, Math.min(props.points.length - 1, Math.round(share * (props.points.length - 1))))
  }

  function step (delta) {
    active.value = Math.max(0, Math.min(props.points.length - 1, (active.value ?? props.points.length - 1) + delta))
  }

  onMounted(() => {
    observer = new ResizeObserver(([entry]) => {
      width.value = entry.contentRect.width
    })
    observer.observe(plot.value)
  })
  onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div
    ref="plot"
    aria-label="Great rate over time. Use the arrow keys to read each point."
    class="plot"
    role="group"
    tabindex="0"
    @blur="active = null"
    @keydown.left.prevent="step(-1)"
    @keydown.right.prevent="step(1)"
    @pointerleave="active = null"
    @pointermove="track"
  >
    <svg aria-hidden="true" :height="HEIGHT" :viewBox="`0 0 ${width} ${HEIGHT}`" :width="width">
      <g v-for="tick in [0, 50, 100]" :key="tick">
        <line
          class="grid"
          :x1="PAD.left"
          :x2="width - PAD.right"
          :y1="y(tick)"
          :y2="y(tick)"
        />

        <text text-anchor="end" :x="PAD.left - 9" :y="y(tick) + 5">{{ tick }}%</text>
      </g>

      <circle
        v-for="(point, i) in points"
        :key="i"
        class="raw"
        :cx="x(i)"
        :cy="y(point.value)"
        r="2.5"
      />

      <path class="area" :d="area" />
      <path class="line" :d="line" />

      <line
        v-if="active !== null"
        class="cross"
        :x1="x(active)"
        :x2="x(active)"
        :y1="PAD.top"
        :y2="y(0)"
      />

      <circle :cx="x(active ?? points.length - 1)" :cy="y(points[active ?? points.length - 1].smooth)" r="5" />
      <text v-if="active === null" class="end" :x="x(points.length - 1) + 10" :y="y(last.smooth) + 5">{{ last.smooth }}%</text>
      <text :x="PAD.left" :y="HEIGHT - 6">{{ dateOf(points[0].time) }}</text>
      <text v-if="points.length > 1" text-anchor="end" :x="width - PAD.right" :y="HEIGHT - 6">{{ dateOf(last.time) }}</text>
    </svg>

    <div v-if="active !== null" aria-live="polite" class="tip" :style="{ left: `clamp(95px, ${x(active)}px, 100% - 95px)`, top: `${Math.min(y(points[active].value), y(points[active].smooth)) - 14}px` }">
      <strong>{{ points[active].value }}%, average {{ points[active].smooth }}%</strong>
      {{ label(points[active]) }}, {{ points[active].checks }} checks
    </div>
  </div>
</template>

<style scoped>
.plot { position: relative; touch-action: pan-y; }
svg { display: block; width: 100%; }
text { fill: var(--mist); font-size: 14px; }
.end { fill: var(--bone); font-weight: 650; }
.grid { stroke: var(--pine-up); }
.cross { stroke: var(--mist); }
.line { fill: none; stroke: var(--c-great); stroke-width: 2; stroke-linejoin: round; stroke-linecap: round; }
.area { fill: var(--c-great); opacity: 0.1; }
circle { fill: var(--c-great); stroke: var(--pine); stroke-width: 2; }
.tip {
  position: absolute;
  width: max-content;
  max-width: 190px;
  padding: 7px 11px;
  transform: translate(-50%, -100%);
  border-radius: 3px;
  background: var(--bone);
  color: var(--night);
  font-size: 0.875rem;
  line-height: 1.35;
  pointer-events: none;
}
.tip strong { display: block; }
.raw { fill: var(--mist); stroke: none; opacity: 0.55; }
</style>
