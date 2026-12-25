<script setup>
  import { computed, ref } from 'vue'
  import { histogram, RESULT_KINDS, RESULT_LABELS, timing } from '@/plugins/store/statsCompute'

  const props = defineProps({
    hits: { type: Array, required: true },
    height: { type: Number, default: 200 },
  })

  const LIMIT = 120
  const active = ref(null)
  const bins = computed(() => histogram(props.hits, { limit: LIMIT }))
  const highest = computed(() => Math.max(1, ...bins.value.map(b => b.total)))
  const usual = computed(() => timing(props.hits)?.bias ?? null)
  const usualAt = computed(() => 50 + (Math.max(-LIMIT, Math.min(LIMIT, usual.value)) / LIMIT) * 50)

  function rangeLabel (bin) {
    if (bin.from === -LIMIT) {
      return `More than ${-bin.to} ms early`
    }
    if (bin.to === LIMIT) {
      return `More than ${bin.from} ms late`
    }
    return bin.from < 0 ? `${-bin.to} to ${-bin.from} ms early` : `${bin.from} to ${bin.to} ms late`
  }

  function details (bin) {
    return RESULT_KINDS.filter(kind => bin[kind] > 0).map(kind => `${bin[kind]} ${RESULT_LABELS[kind].toLowerCase()}`).join(', ') || 'No presses'
  }
</script>

<template>
  <figure>
    <ResultLegend />

    <div class="plot" :style="{ height: `${height}px` }" @pointerleave="active = null">
      <div class="centre" />

      <div v-if="usual !== null" class="usual" :class="{ flip: usualAt > 62 }" :style="{ left: `${usualAt}%` }">
        <span>Usual {{ usual > 0 ? '+' : '' }}{{ usual }} ms</span>
      </div>

      <div
        v-for="(bin, i) in bins"
        :key="bin.from"
        :aria-label="`${rangeLabel(bin)}: ${details(bin)}`"
        class="bin"
        :class="{ active: active === i }"
        role="img"
        :tabindex="bin.total > 0 ? 0 : -1"
        @blur="active = null"
        @focus="active = i"
        @pointerenter="active = i"
      >
        <template v-for="kind in ['fail', 'good', 'great']" :key="kind">
          <i v-if="bin[kind] > 0" :class="kind" :style="{ height: `${(bin[kind] / highest) * 86}%` }" />
        </template>
      </div>

      <div v-if="active !== null" class="tip" :style="{ left: `clamp(90px, ${((active + 0.5) / bins.length) * 100}%, 100% - 90px)` }">
        <strong>{{ rangeLabel(bins[active]) }}</strong>
        {{ details(bins[active]) }}
      </div>
    </div>

    <div aria-hidden="true" class="axis">
      <span>Early</span><span>−60 ms</span><span>Zone centre</span><span>+60 ms</span><span>Late</span>
    </div>
  </figure>
</template>

<style scoped>
.plot { position: relative; display: flex; margin-top: 14px; border-bottom: 1px solid var(--edge); }
.bin { flex: 1; display: flex; flex-direction: column; justify-content: flex-end; gap: 2px; padding: 0 1px; outline-offset: -1px; }
.bin.active { background: rgb(163 185 184 / 10%); }
i { display: block; width: 100%; max-width: 24px; margin: 0 auto; min-height: 3px; }
i:first-child { border-radius: 4px 4px 0 0; }
.great { background: var(--c-great); }
.good { background: var(--c-good); }
.fail { background: var(--c-fail); }
.centre { position: absolute; inset: 0 auto 0 50%; width: 1px; background: var(--edge); }
.usual { position: absolute; inset: 0 auto 0 0; z-index: 1; border-left: 1.5px dashed var(--dust); pointer-events: none; }
.usual span { position: absolute; top: -4px; left: 7px; font-size: 0.875rem; white-space: nowrap; }
.usual.flip span { left: auto; right: 7px; }
.tip {
  position: absolute;
  bottom: calc(100% - 22px);
  z-index: 3;
  width: max-content;
  max-width: 180px;
  padding: 7px 11px;
  transform: translateX(-50%);
  border-radius: 1px;
  background: var(--bone);
  color: var(--night);
  font-size: 0.875rem;
  line-height: 1.35;
  pointer-events: none;
}
.tip strong { display: block; }
.axis { display: flex; justify-content: space-between; margin-top: 7px; color: var(--dust); font-size: 0.875rem; }
.axis span { flex: 1; text-align: center; }
.axis span:first-child { text-align: left; }
.axis span:last-child { text-align: right; }
</style>
