<script setup>
  import { computed, onMounted, ref } from 'vue'
  import { percent, summarize, timing, timingAdvice } from '@/plugins/store/statsCompute'
  import { toast } from '@/plugins/toast'

  const props = defineProps({
    mode: { type: String, required: true },
    summary: { type: Object, required: true },
  })
  defineEmits(['again', 'loadout'])

  const copied = ref(false)
  const heading = ref(null)
  // Read out by screen readers, and Enter starts the next run from here.
  onMounted(() => heading.value.focus({ preventScroll: true }))
  const session = computed(() => props.summary.session)
  const totals = computed(() => summarize([session.value]))
  const pressed = computed(() => session.value.hits.filter(hit => hit[1] !== null))
  const endless = computed(() => props.mode === 'endless')

  const headline = computed(() => {
    if (endless.value) {
      return props.summary.record ? 'New best run' : 'Run over'
    }
    const rate = totals.value.greatRate ?? totals.value.hitRate
    return `${rate}% ${props.mode === 'glyph' ? 'hit' : 'great'}`
  })

  const line = computed(() => {
    const { great, good, fail, checks } = totals.value
    const parts = props.mode === 'glyph'
      ? `${good} hit and ${fail} missed out of ${checks}.`
      : `${great} great, ${good} good and ${fail} missed out of ${checks}.`
    const { rounds, roundsWon, bestStreak, score } = session.value
    if (endless.value) {
      return `${score.toLocaleString('en')} points over ${great + good} checks.`
    }
    const streak = bestStreak >= 3 ? ` Longest great streak: ${bestStreak}.` : ''
    const won = rounds > 0 && percent(roundsWon, rounds) !== null && (props.mode === 'glyph' || props.mode === 'wiggle')
      ? ` Rounds won: ${roundsWon} of ${rounds}.`
      : ''
    return parts + streak + won
  })

  async function share () {
    const { great, good } = totals.value
    const text = endless.value
      ? `I scored ${session.value.score.toLocaleString('en')} over ${great + good} skill checks before missing one. Beat that:`
      : `${headline.value} on ${totals.value.checks} Dead by Daylight skill checks. Beat that:`
    const url = location.origin + location.pathname
    try {
      if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
        await navigator.share({ text, url })
      } else {
        await navigator.clipboard.writeText(`${text} ${url}`)
        copied.value = true
        setTimeout(() => {
          copied.value = false
        }, 2000)
      }
    } catch (error) {
      if (error.name !== 'AbortError') {
        toast('Copying was blocked by the browser')
      }
    }
  }
</script>

<template>
  <div class="summary">
    <h2 ref="heading" tabindex="-1">{{ headline }}</h2>
    <p>{{ line }}</p>

    <template v-if="pressed.length > 0">
      <p class="advice">{{ timingAdvice(timing(pressed)) }}</p>
      <TimingHistogram :height="120" :hits="pressed" />
    </template>

    <div class="actions">
      <button class="btn btn-main" type="button" @click="$emit('again')">Train again</button>
      <button class="btn" type="button" @click="$emit('loadout')">Loadout</button>
      <button class="btn" type="button" @click="share">{{ copied ? 'Copied' : 'Share result' }}</button>
      <RouterLink class="btn" to="/stats/">All stats</RouterLink>
    </div>
  </div>
</template>

<style scoped>
.summary {
  position: absolute;
  left: max(var(--gutter), (100vw - 1320px) / 2);
  top: 50%;
  width: min(47vw, 600px);
  padding: 28px;
  transform: translateY(-50%);
  background: rgb(15 29 34 / 92%);
  border-radius: 4px;
  animation: in 0.35s ease-out;
}
@keyframes in {
  from { opacity: 0; }
}
h2 { margin-bottom: 10px; outline: none; font-size: clamp(2.6rem, 5vw, 4rem); }
.advice { margin: 14px 0 18px; font-weight: 600; }
.actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 22px; }
.actions .btn { padding: 0 16px; }
@media (max-width: 800px), (max-height: 560px) and (orientation: landscape) {
  .summary { position: relative; inset: auto; width: auto; margin: 16px; padding: 20px; transform: none; }
  .actions .btn { flex: 1 1 40%; }
}
</style>
