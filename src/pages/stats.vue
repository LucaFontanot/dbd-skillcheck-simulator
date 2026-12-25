<script setup>
  import { computed, onMounted, ref } from 'vue'
  import GameState from '@/plugins/store/gameState'
  import { clearHistory, encodeHistory, getHistory, importHistory } from '@/plugins/store/sessionManager'
  import {
    byMode,
    calendar,
    formatDuration,
    loadoutImpact,
    MODE_LABELS,
    presses,
    summarize,
    timing,
    timingAdvice,
    trend,
  } from '@/plugins/store/statsCompute'
  import { toast } from '@/plugins/toast'

  const { perks, effects } = GameState.getStatics()
  const catalog = { ...perks, ...effects }
  const RANGES = [
    { value: 7, label: 'Last 7 days' },
    { value: 30, label: 'Last 30 days' },
    { value: 0, label: 'All time' },
  ]
  const PAGE = 15

  const ready = ref(false)
  const history = ref([])
  const mode = ref('all')
  const range = ref(0)
  const shown = ref(PAGE)
  const clearOpen = ref(false)
  const file = ref(null)

  function reload () {
    history.value = getHistory()
  }
  onMounted(() => {
    reload()
    ready.value = true
  })

  const playedModes = computed(() => new Set(history.value.map(s => s.mode)))
  const sessions = computed(() => {
    const since = range.value ? Date.now() - range.value * 86_400_000 : 0
    return history.value.filter(s => (mode.value === 'all' || s.mode === mode.value) && s.startTime >= since)
  })
  const totals = computed(() => summarize(sessions.value))
  const hits = computed(() => presses(sessions.value))
  const aim = computed(() => timing(hits.value))
  const progress = computed(() => trend(sessions.value))
  const modes = computed(() => byMode(sessions.value))
  const impact = computed(() => loadoutImpact(sessions.value, catalog))
  const days = computed(() => calendar(sessions.value))
  const recent = computed(() => sessions.value.toReversed().slice(0, shown.value))
  const headline = computed(() => totals.value.greatRate === null
    ? { value: totals.value.hitRate, label: 'of your glyph checks hit' }
    : { value: totals.value.greatRate, label: 'of your checks are great' })

  const dateTime = time => new Date(time).toLocaleString('en', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false })
  const names = session => [...session.perks, ...session.effects].map(key => catalog[key]?.name ?? key).join(', ')
  const signed = value => `${value > 0 ? '+' : ''}${value}`

  function exportHistory () {
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([encodeHistory(history.value)], { type: 'text/plain' }))
    link.download = 'skill-check-history.txt'
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  }

  async function onFile (event) {
    const [picked] = event.target.files
    event.target.value = ''
    if (!picked) {
      return
    }
    try {
      const added = importHistory(await picked.text())
      reload()
      toast(added === 1 ? '1 session imported' : `${added} sessions imported`)
    } catch (error) {
      toast(error.message === 'Storage is full' ? 'There is no space left to import it' : 'That file is not an exported history')
    }
  }

  function clear () {
    clearHistory()
    reload()
    clearOpen.value = false
  }
</script>

<template>
  <div class="page">
    <h1>Your stats</h1>

    <template v-if="!ready" />

    <div v-else-if="history.length === 0" class="empty">
      <p class="lead">Nothing here yet. Finish a run and this page will show whether you press early or late, how your great rate changes, and which perks throw you off.</p>

      <div class="row">
        <RouterLink class="btn btn-main" to="/">Start training</RouterLink>
        <button class="btn" type="button" @click="file.click()">Import history</button>
      </div>
    </div>

    <template v-else>
      <div class="filters">
        <label>Mode
          <select v-model="mode">
            <option value="all">All modes</option>

            <template v-for="(label, key) in MODE_LABELS" :key="key">
              <option v-if="playedModes.has(key)" :value="key">{{ label }}</option>
            </template>
          </select>
        </label>

        <label>Period
          <select v-model.number="range">
            <option v-for="option in RANGES" :key="option.value" :value="option.value">{{ option.label }}</option>
          </select>
        </label>
      </div>

      <p v-if="sessions.length === 0" class="lead">No runs match these filters. Pick a longer period or another mode.</p>

      <template v-else>
        <section class="overview">
          <p class="hero"><strong>{{ headline.value }}%</strong> <span>{{ headline.label }}</span></p>

          <dl>
            <div><dt>Hit, great or good</dt><dd>{{ totals.hitRate }}%</dd></div>
            <div><dt>Longest great streak</dt><dd>{{ totals.bestStreak || 'Not recorded' }}</dd></div>
            <div><dt>Checks</dt><dd>{{ totals.checks.toLocaleString('en') }}</dd></div>
            <div><dt>Time trained</dt><dd>{{ formatDuration(totals.duration) }}</dd></div>
          </dl>
        </section>

        <section class="panel">
          <h2>When you press</h2>

          <template v-if="hits.length > 0">
            <p class="advice">{{ timingAdvice(aim) }}</p>
            <TimingHistogram :hits="hits" />
            <p v-if="aim.count >= 5" class="note">Half of your presses land within {{ aim.spread }} ms of your usual moment. {{ aim.count.toLocaleString('en') }} presses, measured from the centre of the zone.</p>
          </template>

          <p v-else class="note">These runs were saved before the trainer measured timing. Your next run will show up here.</p>
        </section>

        <div class="pair">
          <div>
            <section class="panel">
              <h2>{{ mode === 'glyph' ? 'Hit' : 'Great' }} rate by {{ progress.unit }}</h2>
              <TrendLine :key="`${mode}-${range}`" :points="progress.points" :unit="progress.unit" />

              <p class="note">Dots are single {{ progress.unit }}s. The line averages the last 5.</p>
            </section>

            <section class="panel">
              <h2>Practice, last 16 weeks</h2>
              <PracticeCalendar :days="days" />
            </section>
          </div>

          <div>
            <section class="panel">
              <h2>Results by mode</h2>
              <ResultBars :rows="modes" />
            </section>

            <section class="panel">
              <h2>What throws you off</h2>

              <div v-if="impact.rows.length > 0" class="scroll-x">
                <table>
                  <thead><tr><th scope="col">Equipped</th><th class="num" scope="col">Great</th><th class="num" scope="col">Miss</th><th v-if="impact.base" class="num" scope="col">Difference</th></tr></thead>

                  <tbody>
                    <tr v-if="impact.base"><td>Nothing</td><td class="num">{{ impact.base.greatRate }}%</td><td class="num">{{ 100 - impact.base.hitRate }}%</td><td class="num" /></tr>

                    <tr v-for="row in impact.rows" :key="row.item.prop">
                      <td>{{ row.item.name }}</td>
                      <td class="num">{{ row.greatRate }}%</td>
                      <td class="num">{{ 100 - row.hitRate }}%</td>
                      <td v-if="impact.base" class="num">{{ signed(row.greatRate - impact.base.greatRate) }} points</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <p v-else class="note">Play at least 10 generator or healing checks with a perk equipped to compare it here.</p>
            </section>
          </div>
        </div>

        <section>
          <h2>Recent runs</h2>

          <div class="scroll-x">
            <table>
              <thead><tr><th scope="col">When</th><th scope="col">Mode</th><th class="num" scope="col">Great</th><th class="num" scope="col">Good</th><th class="num" scope="col">Miss</th><th class="num" scope="col">Usual timing</th><th scope="col">Equipped</th></tr></thead>

              <tbody>
                <tr v-for="s in recent" :key="s.id">
                  <td>{{ dateTime(s.startTime) }}</td>
                  <td>{{ MODE_LABELS[s.mode] ?? s.mode }}</td>
                  <td class="num">{{ s.results.great }}</td>
                  <td class="num">{{ s.results.good }}</td>
                  <td class="num">{{ s.results.fail }}</td>
                  <td class="num">{{ timing(presses([s])) ? `${signed(timing(presses([s])).bias)} ms` : '' }}</td>
                  <td>{{ names(s) }}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <button v-if="shown < sessions.length" class="btn btn-small more" type="button" @click="shown += PAGE">Show more</button>
        </section>
      </template>

      <section class="row">
        <button class="btn" type="button" @click="exportHistory">Export history</button>
        <button class="btn" type="button" @click="file.click()">Import history</button>
        <button class="btn btn-danger" type="button" @click="clearOpen = true">Delete history</button>
      </section>
    </template>

    <input
      ref="file"
      accept=".txt,text/plain"
      aria-label="History file"
      hidden
      type="file"
      @change="onFile"
    >

    <AppDialog v-model="clearOpen" title="Delete history?">
      <p>All {{ history.length }} runs will be removed from this device. This cannot be undone. Export them first if you want a copy.</p>

      <div class="row">
        <button class="btn btn-danger" type="button" @click="clear">Delete history</button>
        <button class="btn" type="button" @click="clearOpen = false">Keep it</button>
      </div>
    </AppDialog>
  </div>
</template>

<style scoped>
section { margin-top: 24px; }
.pair + section { margin-top: 56px; }
section > h2,
.panel h2 { margin-bottom: 14px; font-size: 1.9rem; }
.filters { display: flex; flex-wrap: wrap; gap: 14px 24px; margin-top: 24px; }
.filters + .lead { margin-top: 28px; }
.filters label { display: grid; gap: 4px; color: var(--dust); font-size: 0.9375rem; }
select { min-height: 44px; padding: 0 12px; border: 1px solid var(--edge); border-radius: 1px; background: var(--soot); color: var(--bone); font-size: 1rem; }

.overview { display: flex; flex-wrap: wrap; align-items: end; gap: 28px 64px; margin: 40px 0 36px; }
.hero strong { font-size: clamp(4rem, 9vw, 6rem); font-weight: 600; line-height: 0.9; letter-spacing: -0.03em; }
.hero span { display: block; margin-top: 10px; font-size: 1.1875rem; }
.overview dl { flex: 1 1 420px; display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 18px 28px; }
.overview dt { color: var(--dust); font-size: 0.9375rem; }
.overview dd { font-size: 1.375rem; font-weight: 600; }

.pair { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 440px), 1fr)); gap: 24px; margin-top: 24px; }
.pair > div { display: grid; gap: 24px; align-content: start; min-width: 0; }
.pair .panel { min-width: 0; margin: 0; }
svg + .note,
.plot + .note { margin-top: 10px; }
.advice { margin-bottom: 18px; font-size: 1.125rem; font-weight: 600; }
.note { color: var(--dust); font-size: 0.9688rem; }
figure + .note { margin-top: 16px; }
.row { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 28px; }
.empty { margin-top: 20px; }
.more { margin-top: 16px; }
td { white-space: nowrap; }
td:last-child:not(.num) { white-space: normal; min-width: 160px; }
</style>
