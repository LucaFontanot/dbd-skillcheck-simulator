<script setup>
  import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
  import { useTrainer } from '@/composables/useTrainer'
  import { buttonName, isConnected } from '@/plugins/controller'
  import { GAME_SIZE } from '@/plugins/drawer/skillcheck'
  import { keyName } from '@/plugins/keys'
  import GameState from '@/plugins/store/gameState'

  const props = defineProps({
    mode: { type: String, required: true },
    title: { type: String, required: true },
    lead: { type: String, required: true },
  })

  const RESTING_SIZE = 512 // px, on a desktop screen: see --rest in the styles
  const { perks, effects } = GameState.getStatics()

  const stage = ref(null)
  const canvas = ref(null)
  const loadoutOpen = ref(false)
  const startButton = ref(null)
  const touch = ref(false)
  const box = ref({ width: 0, height: 0 })

  function hitHint () {
    if (touch.value) {
      return 'TAP'
    }
    if (isConnected() && state.settings.controller.keys.length > 0) {
      return buttonName(state.settings.controller.keys[0])
    }
    const key = state.settings.keyboard.keys[0]
    return key ? keyName(key).toUpperCase() : 'CLICK'
  }
  const { state, phase, run, summary, start, pause, stop, resize } = useTrainer(props.mode, { canvas, hint: hitHint })

  const playing = computed(() => phase.value === 'running' || phase.value === 'paused')
  const usesPerks = computed(() => props.mode === 'generator' || props.mode === 'healing')

  const equipped = computed(() => {
    const live = playing.value
    const list = []
    if (usesPerks.value) {
      for (const perk of Object.values(perks)) {
        const entry = (live ? run.perks : state.perks)[perk.prop]
        if (entry?.active && perk.modes.includes(props.mode)) {
          list.push({ item: perk, tokens: entry.tokens ?? null })
        }
      }
    }
    for (const effect of Object.values(effects)) {
      const entry = (live ? run.effects : state.effects)[effect.prop]
      if (entry?.active) {
        list.push({ item: effect, tokens: entry.tokens ?? null })
      }
    }
    return list
  })

  // The dial never outgrows a small screen, whatever size is saved.
  const dialSize = computed(() => {
    const { width, height } = box.value
    const size = GAME_SIZE * state.settings.dialScale / 100
    return width ? Math.max(140, Math.min(size, width * 0.86, height * 0.62)) : size
  })

  const dialOffset = computed(() => {
    const { width, height } = box.value
    if (!run.place || !width) {
      return '0px, 0px'
    }
    const x = Math.max(0, (width - dialSize.value) / 2 - 12) * run.place.x
    const y = Math.max(0, (height - dialSize.value) / 2 - 90) * run.place.y
    return `${Math.round(x)}px, ${Math.round(y)}px`
  })

  // Two identical animations, alternated, so back-to-back misses each get their own jolt.
  const jolting = computed(() => run.flash === 'fail' && playing.value && !run.shaking && !state.settings.calmEffects)

  const barLabel = computed(() => ({
    generator: ['Repair', 'repaired'],
    healing: ['Heal', 'healed'],
    glyph: ['Glyph', 'cleared'],
    wiggle: ['Wiggle', 'escaped'],
  })[props.mode])

  const fitCanvas = () => resize(dialSize.value, RESTING_SIZE / dialSize.value)

  watch(dialSize, fitCanvas)
  watch(phase, value => {
    if (value === 'running') {
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
  })

  // Closing the loadout puts the focus back on its button, where Enter would only open it again.
  watch(loadoutOpen, open => {
    if (!open && phase.value === 'idle') {
      requestAnimationFrame(() => startButton.value?.focus({ preventScroll: true }))
    }
  })

  let observer = null
  onMounted(() => {
    touch.value = window.matchMedia('(hover: none) and (pointer: coarse)').matches
    observer = new ResizeObserver(([entry]) => {
      box.value = { width: entry.contentRect.width, height: entry.contentRect.height }
    })
    observer.observe(stage.value)
    fitCanvas()
    // Canvas text falls back to a system font until the web font is in.
    document.fonts?.ready.then(fitCanvas)
  })
  onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <section ref="stage" class="stage" :class="[`is-${phase}`, { playing }]">
    <TrialScene
      :flash="run.flash"
      :flash-id="run.flashId"
      :power="playing ? run.power : 0.2"
      :still="state.settings.calmEffects"
    />

    <div class="dial" :class="{ placed: run.place }" :style="{ '--size': `${dialSize}px`, '--per-px': 1 / dialSize, '--place': dialOffset }">
      <canvas ref="canvas" :class="{ shake: run.shaking, [`jolt-${run.flashId % 2}`]: jolting }" />
    </div>

    <div class="intro" :inert="phase !== 'idle'">
      <h1>{{ title }}</h1>
      <p>{{ lead }}</p>

      <div class="actions">
        <button ref="startButton" class="btn btn-main" type="button" @click="start">Start training</button>

        <button class="btn" type="button" @click="loadoutOpen = true">
          {{ usesPerks ? 'Perks and effects' : 'Effects' }}
        </button>
      </div>

      <ul v-if="equipped.length > 0" aria-label="Equipped" class="equipped">
        <li v-for="{ item, tokens } in equipped" :key="item.prop" :title="item.name">
          <PerkIcon :item="item" :size="52" :tokens="tokens" />
        </li>
      </ul>

      <p class="keys">
        <template v-if="touch">Tap anywhere when the needle reaches the zone.</template>

        <template v-else>
          Hit with <span class="key">{{ state.settings.keyboard.keys.map(keyName)[0] ?? 'Mouse' }}</span><template v-if="state.settings.mouse && state.settings.keyboard.keys.length > 0"> or a mouse button</template>.
          Start and stop with <span class="key">{{ keyName(state.settings.keyboard.startKey) }}</span>.
        </template>
      </p>
    </div>

    <RunSummary
      v-if="phase === 'ended'"
      :mode="mode"
      :summary="summary"
      @again="start"
      @loadout="loadoutOpen = true"
    />

    <template v-if="playing">
      <ul class="tally">
        <li class="great"><b>{{ run.great }}</b> Great</li>
        <li class="good"><b>{{ run.good }}</b> Good</li>
        <li class="fail"><b>{{ run.fail }}</b> Miss</li>
      </ul>

      <ul v-if="equipped.length > 0" aria-label="Equipped" class="equipped live">
        <li v-for="{ item, tokens } in equipped" :key="item.prop" :title="item.name">
          <PerkIcon :item="item" :size="48" :tokens="tokens" />
        </li>
      </ul>

      <p v-if="phase === 'paused'" class="paused" role="status">Paused</p>

      <div class="dock">
        <div v-if="barLabel" class="bar-wrap">
          <p>
            <span>{{ barLabel[0] }} {{ Math.floor(run.progress * 100) }}%</span>
            <span v-if="run.roundsWon > 0">{{ run.roundsWon }} {{ barLabel[1] }}</span>
          </p>

          <div class="bar" :class="{ full: run.progress >= 1 }">
            <i :style="{ transform: `scaleX(${run.progress})` }" />
          </div>
        </div>

        <p v-else-if="mode === 'endless'" class="score">
          <strong>{{ run.score.toLocaleString('en') }}</strong>
          <span>{{ run.multiplier }}x</span>
          <span>Best {{ state.records.endlessScore.toLocaleString('en') }}</span>
        </p>

        <p v-else class="score"><strong>{{ run.streak }}</strong> <span>greats in a row</span></p>

        <div class="controls">
          <button v-if="phase === 'running'" class="btn" type="button" @click="pause">Pause</button>
          <button v-else class="btn btn-main" type="button" @click="start">Resume</button>
          <button class="btn" type="button" @click="stop">Stop</button>
        </div>
      </div>
    </template>

    <LoadoutDialog v-model="loadoutOpen" :mode="mode" />
  </section>
</template>

<style scoped>
.stage {
  position: relative;
  height: calc(100svh - var(--header) - 44px);
  min-height: 560px;
  overflow: hidden;
  isolation: isolate;
}
.playing { user-select: none; -webkit-user-select: none; touch-action: none; }
.is-running { cursor: crosshair; }

/* Darkens the forest behind the text; gone as soon as a run starts */
.stage::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  background: linear-gradient(90deg, rgb(11 21 24 / 82%), rgb(11 21 24 / 55%) 38%, transparent 62%);
  transition: opacity 0.6s;
}
.playing::after { opacity: 0; }

/* At rest the dial is large and to the side; when a run starts it moves to the
   centre at the size used in play. */
.dial {
  position: absolute;
  top: 50%;
  left: 50%;
  width: var(--size);
  height: var(--size);
  margin: calc(var(--size) / -2) 0 0 calc(var(--size) / -2);
  --rest: 512;
  transform: translate(21vw, 0) scale(calc(var(--rest) * var(--per-px)));
  transition: transform 0.7s cubic-bezier(0.3, 0, 0.1, 1);
  pointer-events: none;
}
.playing .dial { transform: translate(0, 0); }
.playing .dial.placed { transform: translate(var(--place)); transition: none; }
canvas { display: block; width: 100%; height: 100%; }
.shake { animation: shake 0.3s linear infinite; }
.jolt-0 { animation: shake 0.12s linear 3; }
.jolt-1 { animation: jolt 0.12s linear 3; }
@keyframes jolt {
  25% { transform: translateX(6px); }
  75% { transform: translateX(-6px); }
}
@keyframes shake {
  25% { transform: translateX(6px); }
  75% { transform: translateX(-6px); }
}

.intro {
  position: absolute;
  left: max(var(--gutter), (100vw - 1320px) / 2);
  top: 50%;
  width: min(45vw, 610px);
  transform: translateY(-50%);
  transition: opacity 0.3s, visibility 0.3s;
}
.intro > p { max-width: 46ch; margin-top: 20px; font-size: 1.1875rem; }
.intro .keys { margin-top: 24px; font-size: 1rem; color: #c9d6d4; }
.actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 28px; }
.stage:not(.is-idle) .intro { opacity: 0; visibility: hidden; }

.equipped { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 18px; list-style: none; }
.equipped.live { position: absolute; top: 14px; right: var(--gutter); margin: 0; max-width: 50%; justify-content: flex-end; }

.tally { position: absolute; top: 18px; left: var(--gutter); display: grid; gap: 2px; list-style: none; line-height: 1.3; }
.tally li { padding-left: 12px; box-shadow: inset 3px 0 var(--mark); }
.tally b { display: inline-block; min-width: 1.6em; font-size: 1.375rem; font-variant-numeric: tabular-nums; }
.great { --mark: var(--lamp); }
.good { --mark: #7cc0ea; }
.fail { --mark: var(--miss); }

.paused {
  position: absolute;
  top: 50%;
  left: 0;
  right: 0;
  transform: translateY(-50%);
  font: 800 clamp(3rem, 9vw, 6rem) / 1 var(--display);
  text-align: center;
}

.dock {
  position: absolute;
  left: 50%;
  bottom: max(20px, env(safe-area-inset-bottom));
  width: min(560px, 100% - 32px);
  transform: translateX(-50%);
  display: grid;
  gap: 14px;
}
.bar-wrap p { display: flex; justify-content: space-between; margin-bottom: 6px; font-weight: 600; font-variant-numeric: tabular-nums; }
.bar { height: 10px; background: rgb(11 21 24 / 75%); overflow: hidden; }
.bar i { display: block; height: 100%; background: var(--bone); transform-origin: left; }
.bar.full i { background: var(--lamp); }
.score { display: flex; justify-content: center; align-items: baseline; gap: 14px; }
.score strong { font: 800 3.25rem/1 var(--display); }
.controls { display: flex; justify-content: center; gap: 10px; }

@media (max-width: 800px) {
  .stage { height: calc(100svh - var(--header) - 44px); min-height: 540px; }
  .stage::after { background: linear-gradient(transparent 38%, rgb(11 21 24 / 88%) 68%); }
  .dial { --rest: 320; top: 31%; transform: translate(0, 0) scale(calc(var(--rest) * var(--per-px))); }
  .playing .dial { top: 46%; }
  .is-ended .dial { display: none; }
  .stage.is-ended { height: auto; min-height: calc(100svh - var(--header) - 44px); }
  .intro { top: auto; bottom: 22px; left: var(--gutter); right: var(--gutter); width: auto; transform: none; }
  .intro h1 { font-size: clamp(2.5rem, 12vw, 4rem); }
  .intro > p { margin-top: 10px; font-size: 1.0313rem; line-height: 1.45; }
  .actions { margin-top: 16px; }
  .actions .btn { flex: 1; padding: 0 12px; }
  .intro .keys { margin-top: 12px; }
  .equipped { margin-top: 12px; }
}
@media (max-height: 560px) and (orientation: landscape) {
  .stage { min-height: 240px; }
  /* No room to spare: a run takes the whole screen, over the header */
  .stage.playing { position: fixed; inset: 0; z-index: 20; height: auto; background: var(--night); }
  .dial { --rest: 180; transform: translate(24vw, 0) scale(calc(var(--rest) * var(--per-px))); top: 50%; }
  .playing .dial { top: 42%; }
  .intro { top: 50%; bottom: auto; right: auto; width: 50vw; transform: translateY(-50%); }
  .intro h1 { font-size: 2.1rem; }
  .intro > p { margin-top: 8px; font-size: 1rem; line-height: 1.35; }
  .actions { margin-top: 12px; }
  .intro .keys, .intro .equipped { display: none; }
  .stage.is-ended { height: auto; min-height: calc(100svh - var(--header) - 44px); }
  .is-ended .dial { display: none; }
  .dock { width: calc(100% - 32px); grid-template-columns: 1fr auto; align-items: end; bottom: 10px; }
}
</style>
