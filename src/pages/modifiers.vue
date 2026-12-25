<script setup>
  import { watch } from 'vue'
  import Assets from '@/plugins/drawer/assets'
  import GameState from '@/plugins/store/gameState'

  const { modifiers, settings } = GameState.getState()
  const defaults = GameState.getStatics().modifiers

  const seconds = ms => `${(ms / 1000).toFixed(1)} s`
  const degrees = value => `${value}°`
  const groups = [
    {
      title: 'Every check',
      fields: [
        { key: 'speed', label: 'Needle speed', min: 0.5, max: 2.5, step: 0.05, format: v => `${v.toFixed(2)}x`, hint: '1.00x is the speed of the game.' },
        { key: 'advertisetime', label: 'Warning before the check', min: 0, max: 2000, step: 50, format: seconds, hint: 'Time between the sound and the dial.' },
      ],
    },
    {
      title: 'Generator and healing',
      fields: [
        { key: 'frequency', label: 'Longest wait between checks', min: 1000, max: 20_000, step: 500, format: seconds, hint: 'Each wait is random, from half a second up to this.' },
        { key: 'gentime', label: 'Generator repair time', min: 10_000, max: 200_000, step: 5000, format: seconds, hint: '90 seconds for one survivor.' },
        { key: 'healtime', label: 'Healing time', min: 8000, max: 60_000, step: 1000, format: seconds, hint: '16 seconds for one survivor.' },
        { key: 'hyperfocusStacksMax', label: 'Hyperfocus token limit', min: 1, max: 20, step: 1, format: String, hint: 'The game stops at 6.' },
      ],
    },
    {
      title: 'Decisive Strike',
      fields: [
        { key: 'dstime', label: 'Pause between checks', min: 1000, max: 10_000, step: 250, format: seconds, hint: 'Shorter is better for warming up.' },
      ],
    },
    {
      title: 'Glyph',
      fields: [
        { key: 'glyphduration', label: 'Length of an attempt', min: 1000, max: 30_000, step: 500, format: seconds, hint: 'How long you must go without a miss.' },
        { key: 'glyphbasesize', label: 'Zone size', min: 15, max: 90, step: 1, format: degrees, hint: 'Smaller is harder.' },
      ],
    },
    {
      title: 'Wiggle',
      fields: [
        { key: 'wiggleDuration', label: 'Length of a wiggle', min: 2000, max: 60_000, step: 1000, format: seconds, hint: 'How long until you break free.' },
        { key: 'wiggleGreat', label: 'Great zone, each side of centre', min: 1, max: 30, step: 1, format: degrees, hint: 'Narrows a little with each great in a row.' },
        { key: 'wiggleGood', label: 'Good zone, each side of the great', min: 0, max: 40, step: 1, format: degrees, hint: 'Set to 0 for greats only.' },
      ],
    },
  ]
  const warnings = [1, 2, 3, 4].map(n => ({ value: `advertise_0${n}`, label: `Warning ${n}` }))

  watch(modifiers, () => GameState.saveState())

  async function pickSound (name) {
    modifiers.advertise = name
    Assets.unlock()
    await Assets.load([name])
    Assets.play(name, settings.sound)
  }

  function resetAll () {
    Object.assign(modifiers, defaults)
  }
</script>

<template>
  <div class="page">
    <h1>Modifiers</h1>
    <p class="lead">Make training slower to learn or harder than the game. These values apply to every run until you change them. Endless always keeps its own pace.</p>

    <section v-for="group in groups" :key="group.title" class="panel">
      <h2>{{ group.title }}</h2>

      <div class="fields">
        <RangeField
          v-for="{ key, ...field } in group.fields"
          :key="key"
          v-bind="field"
          v-model="modifiers[key]"
          :initial="defaults[key]"
        />
      </div>
    </section>

    <section class="panel">
      <h2>Warning sound</h2>

      <div class="sounds">
        <button
          v-for="sound in warnings"
          :key="sound.value"
          :aria-pressed="modifiers.advertise === sound.value"
          class="btn"
          type="button"
          @click="pickSound(sound.value)"
        >{{ sound.label }}</button>
      </div>
    </section>

    <button class="btn" type="button" @click="resetAll">Reset all modifiers</button>
  </div>
</template>

<style scoped>
.panel { margin: 20px 0; }
.lead + .panel { margin-top: 36px; }
h2 { margin-bottom: 18px; font-size: 1.9rem; }
.fields { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr)); gap: 22px 48px; }
.sounds { display: flex; flex-wrap: wrap; gap: 8px; }
.sounds [aria-pressed='true'] { background: var(--bone); border-color: var(--bone); color: var(--night); }
</style>
